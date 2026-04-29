import Link from 'next/link'
import { requireRole } from '@/lib/auth'
import { getDeveloperApplications } from '@/services/applications'
import { ContactButton } from '@/components/ContactButton'
import { PageHeader } from '@/components/ui/PageHeader'
import type { ApplicationWithProject } from '@/services/applications'

export default async function DeveloperApplicationsPage() {
  const user = await requireRole('developer')
  const { data: applications } = await getDeveloperApplications(user.id)

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <PageHeader
        title="My Applications"
        badge="Developer"
        description="Status of every project you've applied to."
        action={
          <Link
            href="/dashboard/developer"
            className="inline-flex items-center gap-1 rounded-md border border-border-strong bg-surface-1 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground"
          >
            ← dashboard
          </Link>
        }
      />

      <div className="mt-8">
        {applications.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-card py-16 text-center">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-md border border-border-strong bg-background">
              <svg className="h-4 w-4 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
              no_applications_yet
            </p>
            <p className="mt-2 text-[14px] text-foreground">No applications</p>
            <Link
              href="/projects"
              className="mt-5 inline-flex items-center gap-1.5 rounded-md border border-border-strong bg-surface-1 px-3 py-1.5 text-[13px] text-foreground transition-colors hover:border-primary/60 hover:bg-primary/10 hover:text-primary"
            >
              Browse projects
              <span className="font-mono text-[11px]">→</span>
            </Link>
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg border border-border bg-card">
            <div className="grid grid-cols-[1fr_auto_auto_auto] items-center gap-4 border-b border-border bg-surface-1 px-6 py-2.5 font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">
              <span>Project</span>
              <span className="hidden sm:inline">Budget</span>
              <span>Applied</span>
              <span className="text-right">Status</span>
            </div>
            <ul className="divide-y divide-border">
              {applications.map((application) => (
                <ApplicationRow key={application.id} application={application} />
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}

function ApplicationRow({ application }: { application: ApplicationWithProject }) {
  const { project_id, projects: project, status, created_at } = application

  const statusConfig =
    status === 'accepted'
      ? { classes: 'border-success/40 bg-success/10 text-success', label: 'accepted' }
      : status === 'rejected'
        ? { classes: 'border-destructive/40 bg-destructive/10 text-destructive', label: 'rejected' }
        : { classes: 'border-warning/40 bg-warning/10 text-warning', label: 'pending' }

  return (
    <li className="px-6 py-4 transition-colors hover:bg-surface-1">
      <div className="grid grid-cols-[1fr_auto_auto_auto] items-center gap-4">
        <div className="min-w-0">
          <Link
            href={`/projects/${project_id}`}
            className="block truncate text-[14px] font-medium text-foreground transition-colors hover:text-primary"
          >
            {project.title}
          </Link>
          <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
            #{project_id.slice(0, 8)}
          </p>
        </div>
        <span className="hidden font-mono text-[12px] font-mono-tight text-foreground sm:inline">
          {project.budget != null ? `$${project.budget.toLocaleString()}` : '—'}
        </span>
        <span className="font-mono text-[11px] text-muted-foreground">
          {new Date(created_at).toISOString().slice(0, 10)}
        </span>
        <span
          className={`inline-flex items-center gap-1.5 rounded-sm border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] ${statusConfig.classes}`}
        >
          <span className="h-1 w-1 rounded-full bg-current" />
          {statusConfig.label}
        </span>
      </div>

      {status === 'accepted' && (
        <div className="mt-3 border-t border-border pt-3">
          <ContactButton projectId={project_id} />
        </div>
      )}
    </li>
  )
}
