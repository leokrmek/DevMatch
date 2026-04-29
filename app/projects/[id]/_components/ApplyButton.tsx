'use client'

import { useState, useTransition } from 'react'

export function ApplyButton({ projectId }: { projectId: string }) {
  const [applied, setApplied] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const handleApply = () => {
    setError(null)
    startTransition(async () => {
      const res = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ project_id: projectId }),
      })
      const json = await res.json()
      if (!res.ok) {
        setError(json.error ?? 'Something went wrong')
      } else {
        setApplied(true)
      }
    })
  }

  if (applied) {
    return (
      <div className="inline-flex items-center gap-2 rounded-md border border-success/40 bg-success/10 px-4 py-2.5 text-[13px] font-medium text-success">
        <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
        Application submitted
      </div>
    )
  }

  return (
    <div className="space-y-2">
      <button
        onClick={handleApply}
        disabled={isPending}
        className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-[13px] font-medium text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-[0_8px_24px_-8px_hsl(var(--primary)/0.6)] disabled:opacity-50"
      >
        {isPending ? 'Applying…' : 'Apply to this project'}
        <span className="font-mono text-[11px] opacity-70">→</span>
      </button>
      {error && (
        <p className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-[13px] text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
