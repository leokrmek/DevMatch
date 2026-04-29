import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getCurrentUser } from '@/lib/auth'
import { getMessagesForThread, sendMessage, markThreadRead } from '@/services/messaging'

const sendSchema = z.object({
  body: z.string().min(1, 'Message cannot be empty').max(5000, 'Message is too long'),
})

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id: threadId } = await params
  const page = Number(request.nextUrl.searchParams.get('page') ?? 0)

  const { data, error } = await getMessagesForThread(threadId, user.id, page)

  if (error === 'Thread not found') {
    return NextResponse.json({ error: 'Thread not found.' }, { status: 404 })
  }
  if (error) return NextResponse.json({ error }, { status: 500 })

  // Mark messages from the other participant as read
  await markThreadRead(threadId, user.id)

  return NextResponse.json(data)
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id: threadId } = await params
  const body = await request.json()
  const parsed = sendSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 })
  }

  const { data, error } = await sendMessage(threadId, user.id, parsed.data.body)

  if (error === 'Message cannot be empty' || error === 'Message is too long') {
    return NextResponse.json({ error }, { status: 400 })
  }
  if (error) {
    // RLS rejection — user is not a thread participant
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  return NextResponse.json(data, { status: 201 })
}
