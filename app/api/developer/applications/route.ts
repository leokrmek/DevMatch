import { NextResponse } from 'next/server'
import { requireApiRole } from '@/lib/auth'
import { getDeveloperApplications } from '@/services/applications'

export async function GET() {
  const { user, error } = await requireApiRole('developer')
  if (error) return error

  const { data: applications } = await getDeveloperApplications(user.id)
  return NextResponse.json(applications)
}
