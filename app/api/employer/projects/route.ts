import { NextResponse } from 'next/server'
import { requireApiRole } from '@/lib/auth'
import { getEmployerProjects } from '@/services/projects'

export async function GET() {
  const { user, error } = await requireApiRole('employer')
  if (error) return error

  const { data: projects } = await getEmployerProjects(user.id)
  return NextResponse.json(projects)
}
