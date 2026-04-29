import type { Message } from '@/services/messaging'

type Props = {
  message: Message
  currentUserId: string
}

export function MessageBubble({ message, currentUserId }: Props) {
  const isMine = message.sender_id === currentUserId

  return (
    <div className={`flex ${isMine ? 'justify-end' : 'justify-start'} mb-2`}>
      <div className={`max-w-[78%] ${isMine ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
        <div
          className={`rounded-md px-3.5 py-2.5 text-[13.5px] leading-relaxed ${
            isMine
              ? 'rounded-br-sm border border-primary/40 bg-primary/15 text-foreground'
              : 'rounded-bl-sm border border-border bg-background text-foreground'
          }`}
        >
          <p className="whitespace-pre-wrap break-words">{message.body}</p>
        </div>
        <p className="px-1 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
          {formatTime(message.created_at)}
          {isMine && message.read_at && (
            <span className="ml-1.5 text-success">· read</span>
          )}
        </p>
      </div>
    </div>
  )
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
}
