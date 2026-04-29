import { NextResponse } from 'next/server'
import { z } from 'zod'
import { requireApiRole } from '@/lib/auth'
import { getProjects, createProject } from '@/services/projects'

const createProjectSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  budget: z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? null : Number(v)),
    z.number().positive('Budget must be a positive number').nullable()
  ),
  deadline: z.preprocess(
    (v) => (v === '' ? null : v),
    z.string().nullable()
  ),
})

export async function GET() {
  const { data: projects } = await getProjects()
  return NextResponse.json(projects)
}

export async function POST(request: Request) {
  const { user, error } = await requireApiRole('employer')
  if (error) return error

  const body = await request.json()
  const parsed = createProjectSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 })
  }

  const { data, error: serviceError } = await createProject(user.id, parsed.data)

  if (serviceError) {
    return NextResponse.json({ error: serviceError }, { status: 500 })
  }

  return NextResponse.json(data, { status: 201 })
}
