'use client'

import { useState } from 'react'
import type { EmployerApplication } from '@/services/applications'

interface Props {
  projectId: string
  projectTitle: string
}

export function ProjectApplications({ projectId }: Props) {
  const [open, setOpen] = useState(false)
  const [applications, setApplications] = useState<EmployerApplication[] | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function toggle() {
    if (open) {
      setOpen(false)
      return
    }

    if (applications !== null) {
      setOpen(true)
      return
    }

    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`/api/employer/applications?projectId=${projectId}`)
      const json = await res.json()
      if (!res.ok) {
        setError(json.error ?? 'Failed to load applications')
      } else {
        setApplications(json)
        setOpen(true)
      }
    } catch {
      setError('Failed to load applications')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mt-2 space-y-2">
      <button
        onClick={toggle}
        disabled={loading}
        className="font-mono text-[11px] uppercase tracking-[0.14em] text-primary transition-colors hover:text-primary/80 disabled:opacity-50"
      >
        {loading ? 'loading…' : open ? '− hide_applications' : '+ view_applications'}
      </button>

      {error && (
        <p className="font-mono text-[11px] text-destructive">{error}</p>
      )}

      {open && applications !== null && (
        <div className="mt-2 space-y-2">
          {applications.length === 0 ? (
            <p className="font-mono text-[11px] text-muted-foreground">{'// no applications yet'}</p>
          ) : (
            <ul className="space-y-2">
              {applications.map((app) => (
                <li
                  key={app.id}
                  className="rounded-md border border-border bg-card px-3 py-2.5 space-y-1"
                >
                  <p className="text-[13px] font-medium text-foreground">{app.users.name}</p>
                  <p className="font-mono text-[11px] text-muted-foreground">{app.users.email}</p>
                  <div className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.12em]">
                    <span
                      className={
                        app.status === 'accepted'
                          ? 'text-success'
                          : app.status === 'rejected'
                            ? 'text-destructive'
                            : 'text-warning'
                      }
                    >
                      [{app.status}]
                    </span>
                    <span className="text-muted-foreground">
                      {new Date(app.created_at).toISOString().slice(0, 10)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
