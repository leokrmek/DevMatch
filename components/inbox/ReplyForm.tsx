'use client'

import { useState, useTransition, useRef } from 'react'
import { useRouter } from 'next/navigation'

type Props = {
  threadId: string
}

export function ReplyForm({ threadId }: Props) {
  const [body, setBody] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const router = useRouter()

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault()
      submit()
    }
  }

  function submit() {
    const trimmed = body.trim()
    if (!trimmed) return
    setError(null)

    startTransition(async () => {
      const res = await fetch(`/api/threads/${threadId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body: trimmed }),
      })

      const json = await res.json()

      if (!res.ok) {
        setError(json.error ?? 'Something went wrong')
        return
      }

      setBody('')
      textareaRef.current?.focus()
      router.refresh()
    })
  }

  return (
    <div className="space-y-2">
      <textarea
        ref={textareaRef}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        onKeyDown={handleKeyDown}
        rows={3}
        placeholder="// write a reply… (⌘+enter to send)"
        disabled={isPending}
        maxLength={5000}
        className="w-full resize-none rounded-md border border-border bg-background px-3 py-2.5 font-mono text-[13px] text-foreground transition-colors placeholder:text-muted-foreground/70 focus:border-primary/60 focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-50"
      />

      <div className="flex items-center justify-between">
        <span className="font-mono text-[11px] text-muted-foreground">
          {body.length}/5000
        </span>

        <button
          onClick={submit}
          disabled={isPending || !body.trim()}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-3.5 py-1.5 text-[13px] font-medium text-primary-foreground transition-all hover:bg-primary/90 disabled:opacity-40"
        >
          {isPending ? 'Sending…' : 'Send'}
          <span className="font-mono text-[11px] opacity-70">⏎</span>
        </button>
      </div>

      {error && (
        <p className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-[13px] text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
