import { createClient } from '@/lib/supabase/server'

export type EmployerApplication = {
  id: string
  project_id: string
  developer_id: string
  status: 'pending' | 'accepted' | 'rejected'
  created_at: string
  projects: { title: string }
  users: { name: string; email: string }
}

export type ApplicationWithProject = {
  id: string
  project_id: string
  status: 'pending' | 'accepted' | 'rejected'
  created_at: string
  projects: {
    title: string
    budget: number | null
    status: 'open' | 'closed'
  }
}

export async function getDeveloperApplications(
  developerId: string
): Promise<{ data: ApplicationWithProject[]; error: string | null }> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('applications')
    .select('id, project_id, status, created_at, projects(title, budget, status)')
    .eq('developer_id', developerId)
    .order('created_at', { ascending: false })

  if (error) return { data: [], error: error.message }
  return { data: data as unknown as ApplicationWithProject[], error: null }
}

export async function getApplicationsForEmployer(
  employerId: string
): Promise<{ data: EmployerApplication[]; error: string | null }> {
  const supabase = await createClient()

  const { data: projectRows } = await supabase
    .from('projects')
    .select('id')
    .eq('employer_id', employerId)

  if (!projectRows?.length) return { data: [], error: null }

  const projectIds = projectRows.map((p) => p.id)

  const { data, error } = await supabase
    .from('applications')
    .select('id, project_id, developer_id, status, created_at, projects(title), users(name, email)')
    .in('project_id', projectIds)
    .order('created_at', { ascending: false })

  if (error) return { data: [], error: error.message }
  return { data: data as unknown as EmployerApplication[], error: null }
}

export async function updateApplicationStatus(
  applicationId: string,
  status: 'accepted' | 'rejected',
  employerId: string
): Promise<{ error: string | null }> {
  const supabase = await createClient()

  // Fetch application and verify employer owns the project
  const { data: app } = await supabase
    .from('applications')
    .select('project_id, developer_id')
    .eq('id', applicationId)
    .single()

  if (!app) return { error: 'Application not found' }

  const { data: project } = await supabase
    .from('projects')
    .select('id')
    .eq('id', app.project_id)
    .eq('employer_id', employerId)
    .single()

  if (!project) return { error: 'Forbidden' }

  // Accept: run the entire workflow atomically via a single DB-level RPC.
  // The function accept_application handles accepting, rejecting others,
  // and closing the project — all in one transaction with FOR UPDATE row
  // locking so concurrent accepts cannot race.
  if (status === 'accepted') {
    const { error: rpcError } = await supabase.rpc('accept_application', {
      p_application_id: applicationId,
      p_employer_id: employerId,
    })

    if (!rpcError) return { error: null }

    const msg = rpcError.message ?? ''
    if (msg.includes('Forbidden') || msg.includes('Application not found')) {
      return { error: 'Forbidden' }
    }
    if (msg.includes('Project already closed')) {
      return { error: 'Project already closed' }
    }
    return { error: msg }
  }

  // Reject: only update this application
  const { error } = await supabase
    .from('applications')
    .update({ status: 'rejected' })
    .eq('id', applicationId)

  if (error) return { error: error.message }
  return { error: null }
}

export async function getAcceptedApplication(
  projectId: string
): Promise<{ data: { developer_id: string } | null; error: string | null }> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('applications')
    .select('developer_id')
    .eq('project_id', projectId)
    .eq('status', 'accepted')
    .single()

  if (error && error.code !== 'PGRST116') return { data: null, error: error.message }
  return { data: data ?? null, error: null }
}

export async function createApplication(
  developerId: string,
  projectId: string
): Promise<{ data: null; error: string | null }> {
  const supabase = await createClient()

  const { data: project } = await supabase
    .from('projects')
    .select('status')
    .eq('id', projectId)
    .single()

  if (!project) return { data: null, error: 'Project not found' }
  if (project.status !== 'open') return { data: null, error: 'Project is closed' }

  const { error } = await supabase
    .from('applications')
    .insert({ developer_id: developerId, project_id: projectId })

  if (error?.code === '23505') return { data: null, error: 'Already applied' }
  if (error) return { data: null, error: error.message }
  return { data: null, error: null }
}
