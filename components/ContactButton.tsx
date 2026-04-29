'use client'

import { useState } from 'react'

type ContactInfo = {
  name: string
  email: string
  github_url: string | null
  portfolio_url: string | null
}

export function ContactButton({ projectId }: { projectId: string }) {
  const [info, setInfo] = useState<ContactInfo | null>(null)
  const [shown, setShown] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function toggle() {
    if (shown) {
      setShown(false)
      return
    }
    if (info) {
      setShown(true)
      return
    }
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`/api/project-contact?projectId=${projectId}`)
      const json = await res.json()
      if (!res.ok) {
        setError(json.error ?? 'Failed to load contact info')
      } else {
        setInfo(json)
        setShown(true)
      }
    } catch {
      setError('Failed to load contact info')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-2">
      <button
        onClick={toggle}
        disabled={loading}
        className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:text-primary disabled:opacity-50"
      >
        <span className="text-foreground/60">
          {loading ? '…' : shown ? '−' : '+'}
        </span>
        {loading ? 'loading' : shown ? 'hide_contact' : 'view_contact'}
      </button>

      {error && (
        <p className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-1.5 text-[12px] text-destructive">
          {error}
        </p>
      )}

      {shown && info && (
        <div className="overflow-hidden rounded-md border border-border bg-surface-1">
          <div className="border-b border-border bg-surface-2 px-3 py-1.5">
            <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
              {'// contact'}
            </span>
          </div>
          <div className="space-y-1.5 px-3 py-2.5">
            <p className="text-[13px] font-medium text-foreground">{info.name}</p>
            <p className="font-mono text-[11px] text-muted-foreground">{info.email}</p>
            {(info.github_url || info.portfolio_url) && (
              <div className="flex flex-wrap gap-x-3 gap-y-1 pt-1">
                {info.github_url && (
                  <a
                    href={info.github_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-[11px] text-primary transition-colors hover:text-primary/80"
                  >
                    github ↗
                  </a>
                )}
                {info.portfolio_url && (
                  <a
                    href={info.portfolio_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-[11px] text-primary transition-colors hover:text-primary/80"
                  >
                    portfolio ↗
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
