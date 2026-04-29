'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import type { EmployerApplication } from '@/services/applications'
import { ContactButton } from '@/components/ContactButton'
import { MessageDeveloperButton } from './MessageDeveloperButton'

type AppStatus = 'pending' | 'accepted' | 'rejected'

type LocalApplication = EmployerApplication & { updating: boolean }

export function EmployerApplicationsList() {
  const [applications, setApplications] = useState<LocalApplication[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/employer/applications')
      .then((res) => res.json())
      .then((json) => {
        if (Array.isArray(json)) {
          setApplications(json.map((a) => ({ ...a, updating: false })))
        } else {
          setError(json.error ?? 'Failed to load applications')
        }
      })
      .catch(() => setError('Failed to load applications'))
      .finally(() => setLoading(false))
  }, [])

  async function handleStatusChange(applicationId: string, status: 'accepted' | 'rejected') {
    setApplications((prev) =>
      prev.map((a) => (a.id === applicationId ? { ...a, updating: true } : a))
    )

    const res = await fetch('/api/applications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ application_id: applicationId, status }),
    })

    const json = await res.json()

    if (!res.ok) {
      setApplications((prev) =>
        prev.map((a) => (a.id === applicationId ? { ...a, updating: false } : a))
      )
      alert(json.error ?? 'Failed to update status')
      return
    }

    setApplications((prev) =>
      prev.map((a) =>
        a.id === applicationId ? { ...a, status: status as AppStatus, updating: false } : a
      )
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-lg border border-border bg-card py-16">
        <div className="flex items-center gap-3">
          <span className="h-3 w-3 animate-spin rounded-full border-2 border-border-strong border-t-primary" />
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
            loading applications…
          </span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2.5 text-[13px] text-destructive">
        {error}
      </div>
    )
  }

  if (applications.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-card py-16 text-center">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
          no_applications_yet
        </p>
        <p className="mt-2 text-[14px] text-foreground">No applications</p>
        <p className="mt-1 max-w-xs text-[13px] text-muted-foreground">
          Once developers apply to your projects, they appear here.
        </p>
      </div>
    )
  }

  return (
    <ul className="space-y-3">
      {applications.map((app) => (
        <li
          key={app.id}
          className="overflow-hidden rounded-lg border border-border bg-card transition-colors hover:border-border-strong"
        >
          <div className="flex items-center justify-between gap-4 border-b border-border bg-surface-1 px-5 py-2.5">
            <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">
              application · #{app.id.slice(0, 8)}
            </span>
            <StatusBadge status={app.status} />
          </div>

          <div className="px-5 py-5 space-y-4">
            <div>
              <p className="text-[14px] font-medium text-foreground">{app.projects.title}</p>
              <div className="mt-1 flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
                <span>{app.users.name}</span>
                <span>·</span>
                <span>{app.users.email}</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href={`/developers/${app.developer_id}`}
                className="inline-flex items-center gap-1 rounded-md border border-border-strong bg-background px-2.5 py-1 text-[12px] text-muted-foreground transition-colors hover:border-primary/60 hover:bg-primary/10 hover:text-primary"
              >
                View profile
                <span className="font-mono text-[10px]">↗</span>
              </Link>

              {app.status === 'pending' && (
                <>
                  <button
                    onClick={() => handleStatusChange(app.id, 'accepted')}
                    disabled={app.updating}
                    className="rounded-md bg-primary px-3 py-1 text-[12px] font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
                  >
                    Accept
                  </button>
                  <button
                    onClick={() => handleStatusChange(app.id, 'rejected')}
                    disabled={app.updating}
                    className="rounded-md border border-border-strong bg-background px-3 py-1 text-[12px] text-muted-foreground transition-colors hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
                  >
                    Reject
                  </button>
                </>
              )}
            </div>

            {app.status === 'accepted' && (
              <div className="space-y-3 border-t border-border pt-4">
                <ContactButton projectId={app.project_id} />
                <MessageDeveloperButton
                  projectId={app.project_id}
                  developerId={app.developer_id}
                />
              </div>
            )}
          </div>
        </li>
      ))}
    </ul>
  )
}

function StatusBadge({ status }: { status: string }) {
  const config =
    status === 'accepted'
      ? { classes: 'border-success/40 bg-success/10 text-success', label: 'accepted' }
      : status === 'rejected'
        ? { classes: 'border-destructive/40 bg-destructive/10 text-destructive', label: 'rejected' }
        : { classes: 'border-warning/40 bg-warning/10 text-warning', label: 'pending' }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-sm border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] ${config.classes}`}
    >
      <span className="h-1 w-1 rounded-full bg-current" />
      {config.label}
    </span>
  )
}
