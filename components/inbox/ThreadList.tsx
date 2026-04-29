import Link from 'next/link'
import type { MessageThread } from '@/services/messaging'

type Props = {
  threads: MessageThread[]
  currentUserId: string
}

export function ThreadList({ threads, currentUserId }: Props) {
  if (threads.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-md border border-border-strong bg-background">
          <svg className="h-4 w-4 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M21 16V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2h14a2 2 0 002-2z" />
          </svg>
        </div>
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
          no_conversations_yet
        </p>
        <p className="mt-2 text-[14px] text-foreground">No threads</p>
        <p className="mt-1 max-w-xs text-[13px] text-muted-foreground">
          Conversations begin after a developer application is accepted.
        </p>
      </div>
    )
  }

  return (
    <ul className="divide-y divide-border">
      {threads.map((thread) => (
        <ThreadRow key={thread.id} thread={thread} currentUserId={currentUserId} />
      ))}
    </ul>
  )
}

function ThreadRow({
  thread,
  currentUserId,
}: {
  thread: MessageThread
  currentUserId: string
}) {
  const otherUser =
    currentUserId === thread.employer_id ? thread.developer : thread.employer

  const hasUnread =
    thread.last_sender_id !== null && thread.last_sender_id !== currentUserId

  const initials = otherUser?.name
    ? otherUser.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()
    : '?'

  return (
    <li>
      <Link
        href={`/inbox/${thread.id}`}
        className="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-surface-1"
      >
        {/* Unread indicator strip */}
        <span
          className={`h-8 w-0.5 flex-shrink-0 rounded-full transition-colors ${
            hasUnread ? 'bg-primary' : 'bg-transparent'
          }`}
        />

        {/* Avatar */}
        <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-md border border-border-strong bg-background font-mono text-[12px] font-medium text-foreground">
          {initials}
        </div>

        {/* Content */}
        <div className="min-w-0 flex-1">
          <p
            className={`truncate text-[14px] ${
              hasUnread ? 'font-medium text-foreground' : 'text-foreground/85'
            }`}
          >
            {thread.subject}
          </p>
          {otherUser && (
            <p className="mt-0.5 truncate font-mono text-[11px] text-muted-foreground">
              {otherUser.name}
              {thread.project && <> · {thread.project.title}</>}
            </p>
          )}
        </div>

        {/* Time */}
        <time className="flex-shrink-0 font-mono text-[11px] text-muted-foreground">
          {formatDate(thread.last_message_at)}
        </time>
      </Link>
    </li>
  )
}

function formatDate(iso: string) {
  const date = new Date(iso)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

  if (diffDays === 0) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
  }
  if (diffDays === 1) return 'yesterday'
  if (diffDays < 7) return date.toLocaleDateString([], { weekday: 'short' }).toLowerCase()
  return date.toISOString().slice(5, 10)
}
