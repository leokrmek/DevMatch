import { NextResponse } from 'next/server'
import { z } from 'zod'
import { getCurrentUser } from '@/lib/auth'
import { getThreadsForUser, createThread } from '@/services/messaging'

const createThreadSchema = z.object({
  project_id:   z.string().uuid('Invalid project ID'),
  developer_id: z.string().uuid('Invalid developer ID'),
})

export async function GET() {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data, error } = await getThreadsForUser(user.id)

  if (error) return NextResponse.json({ error }, { status: 500 })
  return NextResponse.json(data)
}

export async function POST(request: Request) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  if (user.role !== 'employer') {
    return NextResponse.json({ error: 'Only employers can start a conversation' }, { status: 403 })
  }

  const body = await request.json()
  const parsed = createThreadSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 })
  }

  const { project_id, developer_id } = parsed.data
  const { data, error } = await createThread(user.id, developer_id, project_id)

  if (error === 'Project not found or unauthorized') {
    return NextResponse.json({ error: 'Project not found.' }, { status: 404 })
  }
  if (error === 'No accepted application found for this project') {
    return NextResponse.json(
      { error: 'Messaging is only available after a developer has been accepted.' },
      { status: 403 }
    )
  }
  if (error) {
    return NextResponse.json({ error }, { status: 500 })
  }

  return NextResponse.json(data, { status: 201 })
}
