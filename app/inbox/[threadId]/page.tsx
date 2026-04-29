import { notFound } from 'next/navigation'
import Link from 'next/link'
import { requireAuth } from '@/lib/auth'
import { getThreadById, getMessagesForThread, markThreadRead } from '@/services/messaging'
import { MessageBubble } from '@/components/inbox/MessageBubble'
import { ReplyForm } from '@/components/inbox/ReplyForm'

type Props = {
  params: Promise<{ threadId: string }>
}

export default async function ThreadPage({ params }: Props) {
  const { threadId } = await params
  const user = await requireAuth()

  const [{ data: thread }, { data: messages }] = await Promise.all([
    getThreadById(threadId, user.id),
    getMessagesForThread(threadId, user.id),
  ])

  if (!thread) notFound()

  await markThreadRead(threadId, user.id)

  const otherUser =
    user.id === thread.employer_id ? thread.developer : thread.employer

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      {/* Breadcrumb */}
      <Link
        href="/inbox"
        className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:text-foreground"
      >
        ← inbox
      </Link>

      <div className="mt-6 overflow-hidden rounded-lg border border-border bg-card">
        {/* Header */}
        <div className="border-b border-border bg-surface-1 px-6 py-4">
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
              thread · #{thread.id.slice(0, 8)}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-sm border border-success/30 bg-success/10 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-success">
              <span className="h-1 w-1 animate-pulse-soft rounded-full bg-success" />
              active
            </span>
          </div>
          <h1 className="mt-2 text-[18px] font-medium tracking-tight text-foreground">
            {thread.subject}
          </h1>
          {otherUser && (
            <p className="mt-1 font-mono text-[12px] text-muted-foreground">
              with <span className="text-foreground">{otherUser.name}</span>
              {thread.project && <> · {thread.project.title}</>}
            </p>
          )}
        </div>

        {/* Messages */}
        <div className="flex flex-col gap-1 px-6 py-6">
          {messages.length === 0 ? (
            <p className="py-8 text-center font-mono text-[12px] text-muted-foreground">
              {'// no messages yet — send the first one below'}
            </p>
          ) : (
            messages.map((message) => (
              <MessageBubble
                key={message.id}
                message={message}
                currentUserId={user.id}
              />
            ))
          )}
        </div>

        {/* Reply form */}
        <div className="border-t border-border bg-surface-1 px-6 py-5">
          <ReplyForm threadId={thread.id} />
        </div>
      </div>
    </div>
  )
}
