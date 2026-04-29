import { requireRole } from '@/lib/auth'
import { getEmployerProjects } from '@/services/projects'
import { ActionCard } from '@/components/ui/ActionCard'

export default async function EmployerDashboardPage() {
  const user = await requireRole('employer')
  const { data: projects } = await getEmployerProjects(user.id)
  const openProjects = projects.filter((p) => p.status === 'open').length
  const closedProjects = projects.length - openProjects

  return (
    <div className="mx-auto max-w-6xl px-6 py-10 space-y-10">
      {/* Header / Console */}
      <div className="relative overflow-hidden rounded-lg border border-border bg-card">
        <div className="absolute inset-0 grid-bg opacity-30 pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(60%_60%_at_85%_0%,hsl(189_94%_56%/0.16),transparent_60%)] pointer-events-none" />

        <div className="relative px-7 py-7">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
              dashboard / employer
            </span>
            <span className="h-1 w-1 rounded-full bg-success animate-pulse-soft" />
          </div>
          <div className="mt-2 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-[28px] font-semibold tracking-tight text-foreground">
                Welcome back, <span className="text-muted-foreground">{user.name?.split(' ')[0] ?? 'employer'}</span>
              </h1>
              <p className="mt-1 max-w-md text-[14px] text-muted-foreground">
                Post projects, review applications, find the right developer.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-px overflow-hidden rounded-md border border-border bg-border">
              <Stat label="Total" value={projects.length} />
              <Stat label="Open" value={openProjects} accent="success" />
              <Stat label="Closed" value={closedProjects} />
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
          {'// quick actions'}
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <ActionCard
            title="Post a Project"
            description="Create a new listing and attract developers."
            href="/dashboard/employer/projects"
            accent="indigo"
            label="Post now"
            icon={
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
            }
          />
          <ActionCard
            title="My Projects"
            description="Manage all your listed projects."
            href="/dashboard/employer/projects"
            accent="cyan"
            label="View all"
            icon={
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" />
              </svg>
            }
          />
          <ActionCard
            title="Applications"
            description="Review developers who applied to your projects."
            href="/dashboard/employer/applications"
            accent="amber"
            label="Review"
            icon={
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            }
          />
          <ActionCard
            title="Inbox"
            description="Conversations with developers you've accepted."
            href="/inbox"
            accent="emerald"
            label="Open inbox"
            icon={
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M21 16V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2h14a2 2 0 002-2z" />
              </svg>
            }
          />
        </div>
      </div>
    </div>
  )
}

function Stat({
  label,
  value,
  accent,
}: {
  label: string
  value: number
  accent?: 'success' | 'warning'
}) {
  const valueColor =
    accent === 'success'
      ? 'text-success'
      : accent === 'warning'
        ? 'text-warning'
        : 'text-foreground'

  return (
    <div className="bg-card px-5 py-3 min-w-[100px]">
      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
        {label}
      </p>
      <p className={`mt-1 font-mono text-[18px] font-medium font-mono-tight ${valueColor}`}>
        {value.toString().padStart(2, '0')}
      </p>
    </div>
  )
}
