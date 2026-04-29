import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { getUnreadCount } from '@/services/messaging'

export async function GET() {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { count, error } = await getUnreadCount(user.id)
  if (error) return NextResponse.json({ error }, { status: 500 })

  return NextResponse.json({ count })
}
