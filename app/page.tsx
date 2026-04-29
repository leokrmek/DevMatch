import Link from 'next/link'
import { getCurrentUser } from '@/lib/auth'

export default async function HomePage() {
  const user = await getCurrentUser()

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border">
        {/* Backdrop layers */}
        <div className="absolute inset-0 -z-10 grid-bg opacity-40" />
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(60%_50%_at_50%_0%,hsl(239_84%_67%/0.18),transparent_70%)]" />
        <div className="absolute inset-x-0 top-0 -z-10 h-px accent-line" />

        <div className="mx-auto max-w-6xl px-6 py-20 sm:py-28">
          {/* Tag row */}
          <div className="mb-8 flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-sm border border-border-strong bg-surface-1 px-2 py-1 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
              <span className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-success" />
              v1.0 · operational
            </span>
            <span className="hidden font-mono text-[11px] text-muted-foreground sm:inline">
              {'// a developer marketplace, built for shipping'}
            </span>
          </div>

          <h1 className="max-w-4xl text-[44px] font-semibold leading-[1.05] tracking-tight text-foreground sm:text-[60px]">
            Find the right developer.
            <br />
            <span className="text-muted-foreground">Skip the noise.</span>
          </h1>

          <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
            DevMatch pairs employers with vetted developers. Post a project, review
            applications, and start collaborating &mdash; all in a single, focused workspace.
          </p>

          {/* CTAs */}
          <div className="mt-10 flex flex-wrap items-center gap-3">
            {!user && (
              <>
                <Link
                  href="/auth/register"
                  className="group inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-[13px] font-medium text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-[0_8px_24px_-8px_hsl(var(--primary)/0.6)]"
                >
                  Create account
                  <span className="font-mono text-[11px] opacity-70 transition-opacity group-hover:opacity-100">→</span>
                </Link>
                <Link
                  href="/projects"
                  className="group inline-flex items-center gap-2 rounded-md border border-border-strong bg-surface-1 px-4 py-2.5 text-[13px] font-medium text-foreground transition-colors hover:bg-surface-2"
                >
                  Browse projects
                  <span className="font-mono text-[11px] text-muted-foreground transition-colors group-hover:text-foreground">↗</span>
                </Link>
              </>
            )}

            {user?.role === 'employer' && (
              <Link
                href="/dashboard/employer"
                className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-[13px] font-medium text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Open dashboard
                <span className="font-mono text-[11px] opacity-70">→</span>
              </Link>
            )}

            {user?.role === 'developer' && (
              <Link
                href="/dashboard/developer"
                className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-[13px] font-medium text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Open dashboard
                <span className="font-mono text-[11px] opacity-70">→</span>
              </Link>
            )}
          </div>

          {/* Stat strip */}
          <div className="mt-16 grid max-w-2xl grid-cols-3 gap-px overflow-hidden rounded-md border border-border bg-border">
            <Stat label="Projects shipped" value="2,184" />
            <Stat label="Avg match time" value="3.2d" />
            <Stat label="Active devs" value="847" />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="border-b border-border">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <div className="mb-10 flex items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                {'// 03 — workflow'}
              </p>
              <h2 className="mt-2 text-[26px] font-semibold tracking-tight">
                How it works
              </h2>
            </div>
            <span className="hidden font-mono text-[11px] text-muted-foreground sm:inline">
              employer ⟶ developer ⟶ ship
            </span>
          </div>

          <div className="grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-3">
            <FeatureCard
              step="01"
              title="Post a project"
              description="Define the scope, budget, and deadline. Publish to the marketplace in under two minutes."
              accent="indigo"
            />
            <FeatureCard
              step="02"
              title="Review applications"
              description="Vetted developers apply. Inspect profiles, skills, and links — accept the right one with a click."
              accent="cyan"
            />
            <FeatureCard
              step="03"
              title="Collaborate"
              description="Once accepted, contact details unlock and an inbox thread opens. Start building, immediately."
              accent="emerald"
            />
          </div>
        </div>
      </section>

      {/* Closing strip */}
      <section className="border-b border-border">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-6 py-14 sm:flex-row sm:items-center">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
              ready to start
            </p>
            <p className="mt-2 max-w-md text-[18px] font-medium tracking-tight text-foreground">
              Build the team that builds your product.
            </p>
          </div>
          <Link
            href={user ? `/dashboard/${user.role}` : '/auth/register'}
            className="inline-flex items-center gap-2 rounded-md border border-border-strong bg-surface-1 px-4 py-2.5 text-[13px] font-medium text-foreground transition-colors hover:border-primary/60 hover:bg-primary/10 hover:text-primary"
          >
            {user ? 'Open dashboard' : 'Get started'}
            <span className="font-mono text-[11px]">→</span>
          </Link>
        </div>
      </section>
    </>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-card px-5 py-4">
      <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">
        {label}
      </p>
      <p className="mt-1.5 font-mono text-[20px] font-medium tracking-tight text-foreground">
        {value}
      </p>
    </div>
  )
}

function FeatureCard({
  step,
  title,
  description,
  accent,
}: {
  step: string
  title: string
  description: string
  accent: 'indigo' | 'cyan' | 'emerald'
}) {
  const accentColor =
    accent === 'indigo'
      ? 'text-primary'
      : accent === 'cyan'
        ? 'text-cyan-accent'
        : 'text-success'

  return (
    <div className="group relative bg-card p-7 transition-colors hover:bg-surface-1">
      <div className="flex items-center justify-between">
        <span className={`font-mono text-[11px] uppercase tracking-[0.18em] ${accentColor}`}>
          {step}
        </span>
        <span className="h-1 w-1 rounded-full bg-muted-foreground/40 transition-colors group-hover:bg-foreground" />
      </div>
      <h3 className="mt-6 text-[17px] font-medium tracking-tight text-foreground">{title}</h3>
      <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">{description}</p>
    </div>
  )
}
