import Link from 'next/link'
import { getProjects } from '@/services/projects'
import type { Project } from '@/types'
import { PageHeader } from '@/components/ui/PageHeader'

export default async function ProjectsPage() {
  const { data: projects } = await getProjects()
  const openCount = projects.filter((p) => p.status === 'open').length

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <PageHeader
        title="Marketplace"
        badge="Browse projects"
        description="Open projects across the network. Apply to the ones that match your stack."
        action={
          <span className="inline-flex items-center gap-1.5 rounded-md border border-border-strong bg-surface-1 px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse-soft" />
            {openCount} open
          </span>
        }
      />

      <div className="mt-8">
        {projects.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-card py-20 text-center">
      <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-md border border-border-strong bg-background">
        <svg className="h-4 w-4 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z" />
        </svg>
      </div>
      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
        no_projects_found
      </p>
      <p className="mt-2 text-[14px] text-foreground">Nothing on the marketplace yet</p>
      <p className="mt-1 max-w-xs text-[13px] text-muted-foreground">
        Check back soon — new projects post regularly.
      </p>
    </div>
  )
}

function ProjectCard({ project }: { project: Project }) {
  const isOpen = project.status === 'open'

  return (
    <Link
      href={`/projects/${project.id}`}
      className="group relative flex flex-col overflow-hidden rounded-lg border border-border bg-card p-5 transition-all hover:border-border-strong hover:bg-surface-1"
    >
      {/* Top meta row */}
      <div className="mb-4 flex items-center justify-between">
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
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
          #{project.id.slice(0, 6)}
        </span>
      </div>

      <h2 className="text-[15px] font-medium leading-snug tracking-tight text-foreground transition-colors group-hover:text-primary">
        {project.title}
      </h2>

      <p className="mt-2 line-clamp-2 flex-1 text-[13px] leading-relaxed text-muted-foreground">
        {project.description}
      </p>

      {/* Bottom meta row */}
      <div className="mt-5 flex items-center justify-between border-t border-border pt-3 transition-colors group-hover:border-border-strong">
        <div className="flex items-center gap-3">
          {project.budget != null && (
            <span className="font-mono text-[12px] font-medium text-foreground font-mono-tight">
              ${project.budget.toLocaleString()}
            </span>
          )}
          {project.deadline && (
            <span className="font-mono text-[11px] text-muted-foreground">
              {new Date(project.deadline).toISOString().slice(0, 10)}
            </span>
          )}
        </div>
        <svg
          className="h-3.5 w-3.5 text-muted-foreground transition-all group-hover:translate-x-0.5 group-hover:text-foreground"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      </div>
    </Link>
  )
}
