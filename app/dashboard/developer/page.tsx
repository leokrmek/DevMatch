import { requireRole } from '@/lib/auth'
import { getDeveloperApplications } from '@/services/applications'
import { getOwnProfile } from '@/services/profiles'
import { ProfileForm } from './_components/ProfileForm'
import { ActionCard } from '@/components/ui/ActionCard'
import { AvatarUpload } from '@/components/AvatarUpload'

export default async function DeveloperDashboardPage() {
  const user = await requireRole('developer')
  const [{ data: applications }, { data: profile }] = await Promise.all([
    getDeveloperApplications(user.id),
    getOwnProfile(user.id),
  ])

  const acceptedCount = applications.filter((a) => a.status === 'accepted').length
  const pendingCount = applications.filter((a) => a.status === 'pending').length

  return (
    <div className="mx-auto max-w-6xl px-6 py-10 space-y-10">
      {/* Header / Console */}
      <div className="relative overflow-hidden rounded-lg border border-border bg-card">
        <div className="absolute inset-0 grid-bg opacity-30 pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(60%_60%_at_85%_0%,hsl(239_84%_67%/0.18),transparent_60%)] pointer-events-none" />

        <div className="relative px-7 py-7">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
              dashboard / developer
            </span>
            <span className="h-1 w-1 rounded-full bg-success animate-pulse-soft" />
          </div>
          <div className="mt-2 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-[28px] font-semibold tracking-tight text-foreground">
                Welcome back, <span className="text-muted-foreground">{user.name?.split(' ')[0] ?? 'developer'}</span>
              </h1>
              <p className="mt-1 max-w-md text-[14px] text-muted-foreground">
                Browse projects, track applications, and keep your profile sharp.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-px overflow-hidden rounded-md border border-border bg-border">
              <Stat label="Applied" value={applications.length} />
              <Stat label="Pending" value={pendingCount} accent="warning" />
              <Stat label="Accepted" value={acceptedCount} accent="success" />
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
          {'// quick actions'}
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <ActionCard
            title="Browse Projects"
            description="Find open projects that match your stack."
            href="/projects"
            accent="indigo"
            label="Explore"
            icon={
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 11A6 6 0 115 11a6 6 0 0112 0z" />
              </svg>
            }
          />
          <ActionCard
            title="My Applications"
            description="Status of every project you've applied to."
            href="/dashboard/developer/applications"
            accent="cyan"
            label="View all"
            icon={
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            }
          />
          <ActionCard
            title="Inbox"
            description="Conversations with employers who accepted you."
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

      {/* Profile */}
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
          {'// profile'}
        </p>
        <div className="mt-5 overflow-hidden rounded-lg border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border bg-surface-1 px-6 py-3.5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-sm border border-border-strong bg-background text-primary">
                <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </span>
              <h2 className="text-[14px] font-medium text-foreground">My profile</h2>
            </div>
            <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">
              shown_to_employers
            </p>
          </div>
          <div className="space-y-7 p-7">
            <AvatarUpload
              userId={user.id}
              fallbackLabel={user.name ?? user.email}
              currentAvatarUrl={user.avatar_url}
            />
            <ProfileForm initial={profile} />
          </div>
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
