import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getProjectById } from '@/services/projects'
import { getCurrentUser } from '@/lib/auth'
import { ApplyButton } from './_components/ApplyButton'

export const dynamic = 'force-dynamic'

interface Props {
  params: { id: string }
}

export default async function ProjectDetailPage({ params }: Props) {
  const [{ data: project }, currentUser] = await Promise.all([
    getProjectById(params.id),
    getCurrentUser(),
  ])

  if (!project) notFound()

  const isDeveloper = currentUser?.role === 'developer'
  const isOpen = project.status === 'open'

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      {/* Breadcrumb */}
      <Link
        href="/projects"
        className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:text-foreground"
      >
        ← marketplace
      </Link>

      <div className="mt-6 overflow-hidden rounded-lg border border-border bg-card">
        {/* Header strip */}
        <div className="flex items-center justify-between border-b border-border bg-surface-1 px-6 py-3">
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
            project · #{project.id.slice(0, 8)}
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-sm border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] ${
              isOpen
                ? 'border-success/30 bg-success/10 text-success'
                : 'border-border-strong bg-background text-muted-foreground'
            }`}
          >
            <span className={`h-1 w-1 rounded-full ${isOpen ? 'bg-success' : 'bg-muted-foreground'}`} />
            {isOpen ? 'open' : 'closed'}
          </span>
        </div>

        <div className="px-7 py-7">
          <h1 className="text-[26px] font-semibold leading-tight tracking-tight text-foreground">
            {project.title}
          </h1>

          {/* Meta row */}
          <div className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-md border border-border bg-border sm:grid-cols-3">
            <Meta label="Budget" value={project.budget != null ? `$${project.budget.toLocaleString()}` : '—'} mono />
            <Meta
              label="Deadline"
              value={project.deadline ? new Date(project.deadline).toISOString().slice(0, 10) : '—'}
              mono
            />
            <Meta label="Status" value={isOpen ? 'Accepting applications' : 'Closed'} />
          </div>

          {/* Description */}
          <div className="mt-7">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
              {'// description'}
            </p>
            <p className="mt-3 whitespace-pre-wrap text-[14px] leading-relaxed text-foreground/90">
              {project.description}
            </p>
          </div>

          {/* Requirements */}
          {project.requirements.length > 0 && (
            <div className="mt-7 border-t border-border pt-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                {'// requirements'}
              </p>
              <ul className="mt-3 space-y-2">
                {project.requirements.map((req, i) => (
                  <li key={i} className="flex items-start gap-3 text-[14px] text-foreground/90">
                    <span className="mt-2 h-1 w-1 flex-shrink-0 rounded-full bg-primary" />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* CTA */}
          <div className="mt-8 border-t border-border pt-6">
            {!currentUser && (
              <Link
                href="/auth/login"
                className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-[13px] font-medium text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-[0_8px_24px_-8px_hsl(var(--primary)/0.6)]"
              >
                Sign in to apply
                <span className="font-mono text-[11px] opacity-70">→</span>
              </Link>
            )}
            {isDeveloper && isOpen && <ApplyButton projectId={project.id} />}
            {isDeveloper && !isOpen && (
              <p className="font-mono text-[12px] text-muted-foreground">
                {'// this project is no longer accepting applications'}
              </p>
            )}
            {currentUser && !isDeveloper && (
              <p className="font-mono text-[12px] text-muted-foreground">
                {'// only developers can apply to projects'}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function Meta({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="bg-card px-4 py-3">
      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
        {label}
      </p>
      <p
        className={`mt-1 text-[14px] font-medium text-foreground ${
          mono ? 'font-mono font-mono-tight' : ''
        }`}
      >
        {value}
      </p>
    </div>
  )
}
