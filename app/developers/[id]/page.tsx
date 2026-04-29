import { notFound } from 'next/navigation'
import Link from 'next/link'
import { requireRole } from '@/lib/auth'
import { getDeveloperProfile } from '@/services/profiles'

interface Props {
  params: { id: string }
}

export default async function DeveloperProfilePage({ params }: Props) {
  await requireRole('employer')

  const { data: developer } = await getDeveloperProfile(params.id)

  if (!developer) notFound()

  const initials = developer.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <Link
        href="/dashboard/employer"
        className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:text-foreground"
      >
        ← dashboard
      </Link>

      <div className="mt-6 overflow-hidden rounded-lg border border-border bg-card">
        {/* Identity strip */}
        <div className="border-b border-border bg-surface-1 px-6 py-5">
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
              developer · #{developer.id.slice(0, 8)}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-sm border border-success/30 bg-success/10 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-success">
              <span className="h-1 w-1 animate-pulse-soft rounded-full bg-success" />
              available
            </span>
          </div>

          <div className="mt-4 flex items-center gap-4">
            <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-md border border-border-strong bg-background font-mono text-[16px] font-medium text-foreground">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-[20px] font-medium tracking-tight text-foreground">
                {developer.name}
              </h1>
              <p className="mt-1 truncate font-mono text-[12px] text-muted-foreground">
                {developer.email}
              </p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="divide-y divide-border">
          {/* About */}
          {developer.bio ? (
            <section className="px-6 py-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                {'// about'}
              </p>
              <p className="mt-3 whitespace-pre-wrap text-[14px] leading-relaxed text-foreground/90">
                {developer.bio}
              </p>
            </section>
          ) : (
            <section className="px-6 py-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                {'// about'}
              </p>
              <p className="mt-3 font-mono text-[12px] text-muted-foreground">
                — no bio provided
              </p>
            </section>
          )}

          {/* Skills */}
          <section className="px-6 py-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
              {`// skills · ${String(developer.skills.length).padStart(2, '0')}`}
            </p>
            {developer.skills.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {developer.skills.map((skill, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center rounded-sm border border-border-strong bg-surface-1 px-2 py-1 font-mono text-[11px] text-foreground/90"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-3 font-mono text-[12px] text-muted-foreground">
                — no skills listed
              </p>
            )}
          </section>

          {/* Links */}
          <section className="px-6 py-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
              {'// links'}
            </p>
            {developer.github_url || developer.portfolio_url ? (
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {developer.github_url && (
                  <ExternalLink href={developer.github_url} label="github" url={developer.github_url} />
                )}
                {developer.portfolio_url && (
                  <ExternalLink href={developer.portfolio_url} label="portfolio" url={developer.portfolio_url} />
                )}
              </div>
            ) : (
              <p className="mt-3 font-mono text-[12px] text-muted-foreground">
                — no links provided
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}

function ExternalLink({ href, label, url }: { href: string; label: string; url: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex items-center justify-between gap-3 rounded-md border border-border bg-surface-1 px-3.5 py-2.5 transition-colors hover:border-primary/40 hover:bg-surface-2"
    >
      <div className="min-w-0 flex-1">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
          {label}
        </p>
        <p className="mt-0.5 truncate font-mono text-[12px] text-foreground group-hover:text-primary">
          {url.replace(/^https?:\/\//, '').replace(/\/$/, '')}
        </p>
      </div>
      <span className="flex-shrink-0 font-mono text-[12px] text-muted-foreground group-hover:text-primary">
        ↗
      </span>
    </a>
  )
}
