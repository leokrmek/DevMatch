import { NextResponse } from 'next/server'
import { requireApiRole } from '@/lib/auth'
import { getApplicationsForEmployer } from '@/services/applications'

export async function GET() {
  const { user, error } = await requireApiRole('employer')
  if (error) return error

  const { data, error: serviceError } = await getApplicationsForEmployer(user.id)
  if (serviceError) return NextResponse.json({ error: serviceError }, { status: 500 })

  return NextResponse.json(data)
}
