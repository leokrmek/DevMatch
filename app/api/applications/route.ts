import { NextResponse } from 'next/server'
import { z } from 'zod'
import { requireApiRole } from '@/lib/auth'
import { createApplication, updateApplicationStatus } from '@/services/applications'

const schema = z.object({
  project_id: z.string().uuid('Invalid project ID'),
})

export async function POST(request: Request) {
  const { user, error } = await requireApiRole('developer')
  if (error) return error

  const body = await request.json()
  const parsed = schema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 })
  }

  const { error: serviceError } = await createApplication(user.id, parsed.data.project_id)

  if (serviceError === 'Project is closed') {
    return NextResponse.json({ error: 'This project is no longer accepting applications.' }, { status: 409 })
  }
  if (serviceError === 'Project not found') {
    return NextResponse.json({ error: 'Project not found.' }, { status: 404 })
  }
  if (serviceError === 'Already applied') {
    return NextResponse.json({ error: 'You have already applied to this project.' }, { status: 409 })
  }
  if (serviceError) {
    return NextResponse.json({ error: serviceError }, { status: 500 })
  }

  return NextResponse.json({ success: true }, { status: 201 })
}

const patchSchema = z.object({
  application_id: z.string().uuid('Invalid application ID'),
  status: z.enum(['accepted', 'rejected']),
})

export async function PATCH(request: Request) {
  const { user, error } = await requireApiRole('employer')
  if (error) return error

  const body = await request.json()
  const parsed = patchSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 })
  }

  const { error: serviceError } = await updateApplicationStatus(
    parsed.data.application_id,
    parsed.data.status,
    user.id
  )

  if (serviceError === 'Forbidden') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
  if (serviceError === 'Application not found') {
    return NextResponse.json({ error: 'Application not found.' }, { status: 404 })
  }
  if (serviceError === 'Project already closed') {
    return NextResponse.json({ error: 'This project has already been closed.' }, { status: 409 })
  }
  if (serviceError) {
    return NextResponse.json({ error: serviceError }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}
