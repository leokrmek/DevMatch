import { createClient } from '@/lib/supabase/server'

export type MessageThread = {
  id: string
  project_id: string
  employer_id: string
  developer_id: string
  subject: string
  last_message_at: string
  last_sender_id: string | null
  created_at: string
  employer: { id: string; name: string } | null
  developer: { id: string; name: string } | null
  project: { title: string } | null
}

export type Message = {
  id: string
  thread_id: string
  sender_id: string
  body: string
  read_at: string | null
  created_at: string
}

const PAGE_SIZE = 30

export async function getThreadsForUser(
  userId: string
): Promise<{ data: MessageThread[]; error: string | null }> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('message_threads')
    .select(
      `id, project_id, employer_id, developer_id, subject,
       last_message_at, last_sender_id, created_at,
       employer:users!employer_id(id, name),
       developer:users!developer_id(id, name),
       project:projects(title)`
    )
    .or(`employer_id.eq.${userId},developer_id.eq.${userId}`)
    .order('last_message_at', { ascending: false })

  if (error) return { data: [], error: error.message }
  return { data: data as unknown as MessageThread[], error: null }
}

export async function getThreadById(
  threadId: string,
  userId: string
): Promise<{ data: MessageThread | null; error: string | null }> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('message_threads')
    .select(
      `id, project_id, employer_id, developer_id, subject,
       last_message_at, last_sender_id, created_at,
       employer:users!employer_id(id, name),
       developer:users!developer_id(id, name),
       project:projects(title)`
    )
    .eq('id', threadId)
    .or(`employer_id.eq.${userId},developer_id.eq.${userId}`)
    .single()

  if (error) return { data: null, error: 'Thread not found' }
  return { data: data as unknown as MessageThread, error: null }
}

export async function getMessagesForThread(
  threadId: string,
  userId: string,
  page = 0
): Promise<{ data: Message[]; error: string | null }> {
  const supabase = await createClient()

  // RLS ensures only participants can read. The extra .or() is a belt-and-suspenders
  // guard so callers get an empty result (not an RLS error) on bad input.
  const { data: thread } = await supabase
    .from('message_threads')
    .select('id')
    .eq('id', threadId)
    .or(`employer_id.eq.${userId},developer_id.eq.${userId}`)
    .maybeSingle()

  if (!thread) return { data: [], error: 'Thread not found' }

  const { data, error } = await supabase
    .from('messages')
    .select('id, thread_id, sender_id, body, read_at, created_at')
    .eq('thread_id', threadId)
    .order('created_at', { ascending: true })
    .range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1)

  if (error) return { data: [], error: error.message }
  return { data: data ?? [], error: null }
}

export async function createThread(
  employerId: string,
  developerId: string,
  projectId: string
): Promise<{ data: MessageThread | null; error: string | null }> {
  const supabase = await createClient()

  // Verify: accepted application must exist for this employer+developer+project
  const { data: project } = await supabase
    .from('projects')
    .select('id, title')
    .eq('id', projectId)
    .eq('employer_id', employerId)
    .single()

  if (!project) return { data: null, error: 'Project not found or unauthorized' }

  const { data: app } = await supabase
    .from('applications')
    .select('id')
    .eq('project_id', projectId)
    .eq('developer_id', developerId)
    .eq('status', 'accepted')
    .maybeSingle()

  if (!app) return { data: null, error: 'No accepted application found for this project' }

  // Insert; on duplicate (23505) return the existing thread instead
  const { data: thread, error } = await supabase
    .from('message_threads')
    .insert({
      employer_id:  employerId,
      developer_id: developerId,
      project_id:   projectId,
      subject:      project.title,
    })
    .select(
      `id, project_id, employer_id, developer_id, subject,
       last_message_at, last_sender_id, created_at,
       employer:users!employer_id(id, name),
       developer:users!developer_id(id, name),
       project:projects(title)`
    )
    .single()

  if (error?.code === '23505') {
    // Thread already exists — return it
    return getThreadById(
      await getExistingThreadId(supabase, employerId, developerId, projectId),
      employerId
    )
  }

  if (error) return { data: null, error: error.message }
  return { data: thread as unknown as MessageThread, error: null }
}

async function getExistingThreadId(
  supabase: Awaited<ReturnType<typeof createClient>>,
  employerId: string,
  developerId: string,
  projectId: string
): Promise<string> {
  const { data } = await supabase
    .from('message_threads')
    .select('id')
    .eq('employer_id', employerId)
    .eq('developer_id', developerId)
    .eq('project_id', projectId)
    .single()
  return data!.id
}

export async function sendMessage(
  threadId: string,
  senderId: string,
  body: string
): Promise<{ data: Message | null; error: string | null }> {
  const supabase = await createClient()

  const trimmed = body.trim()
  if (!trimmed) return { data: null, error: 'Message cannot be empty' }
  if (trimmed.length > 5000) return { data: null, error: 'Message is too long' }

  const { data, error } = await supabase
    .from('messages')
    .insert({ thread_id: threadId, sender_id: senderId, body: trimmed })
    .select('id, thread_id, sender_id, body, read_at, created_at')
    .single()

  // The DB trigger (sync_thread_on_message) updates last_message_at + last_sender_id.

  if (error) return { data: null, error: error.message }
  return { data, error: null }
}

export async function getUnreadCount(
  userId: string
): Promise<{ count: number; error: string | null }> {
  const supabase = await createClient()

  // Get all threads the user participates in
  const { data: threads } = await supabase
    .from('message_threads')
    .select('id')
    .or(`employer_id.eq.${userId},developer_id.eq.${userId}`)

  const threadIds = threads?.map((t) => t.id) ?? []
  if (threadIds.length === 0) return { count: 0, error: null }

  // Count messages not sent by the user that haven't been read yet
  const { count, error } = await supabase
    .from('messages')
    .select('id', { count: 'exact', head: true })
    .in('thread_id', threadIds)
    .neq('sender_id', userId)
    .is('read_at', null)

  if (error) return { count: 0, error: error.message }
  return { count: count ?? 0, error: null }
}

export async function markThreadRead(
  threadId: string,
  userId: string
): Promise<{ error: string | null }> {
  const supabase = await createClient()

  const { error } = await supabase
    .from('messages')
    .update({ read_at: new Date().toISOString() })
    .eq('thread_id', threadId)
    .neq('sender_id', userId)
    .is('read_at', null)

  if (error) return { error: error.message }
  return { error: null }
}
