import Link from 'next/link'
import { requireRole } from '@/lib/auth'
import { getEmployerProjects } from '@/services/projects'
import { CreateProjectForm } from '../_components/CreateProjectForm'
import { PageHeader } from '@/components/ui/PageHeader'
import type { Project } from '@/types'

export default async function EmployerProjectsPage() {
  const user = await requireRole('employer')
  const { data: projects } = await getEmployerProjects(user.id)

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <PageHeader
        title="My Projects"
        badge="Employer"
        description="Manage listings and post new projects."
        action={
          <Link
            href="/dashboard/employer"
            className="inline-flex items-center gap-1 rounded-md border border-border-strong bg-surface-1 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground"
          >
            ← dashboard
          </Link>
        }
      />

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_400px]">
        {/* Projects List */}
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
            {`// your projects · ${projects.length}`}
          </p>

          {projects.length === 0 ? (
            <div className="mt-5 flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-card py-16 text-center">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-md border border-border-strong bg-background">
                <svg className="h-4 w-4 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" />
                </svg>
              </div>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                no_projects_yet
              </p>
              <p className="mt-2 text-[14px] text-foreground">No projects posted yet</p>
              <p className="mt-1 max-w-xs text-[13px] text-muted-foreground">
                Post your first project to get started.
              </p>
            </div>
          ) : (
            <div className="mt-5 overflow-hidden rounded-lg border border-border bg-card">
              <ul className="divide-y divide-border">
                {projects.map((project) => (
                  <ProjectRow key={project.id} project={project} />
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Create Project Form */}
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
            {'// post new project'}
          </p>
          <div className="mt-5 overflow-hidden rounded-lg border border-border bg-card">
            <div className="flex items-center gap-2.5 border-b border-border bg-surface-1 px-5 py-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-sm border border-border-strong bg-background text-primary">
                <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
              </span>
              <h2 className="text-[14px] font-medium text-foreground">New project</h2>
            </div>
            <div className="p-5">
              <CreateProjectForm />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function ProjectRow({ project }: { project: Project }) {
  const isOpen = project.status === 'open'
  return (
    <li className="flex items-center justify-between gap-4 px-6 py-4 transition-colors hover:bg-surface-1">
      <div className="min-w-0 flex-1">
        <p className="truncate text-[14px] font-medium text-foreground">{project.title}</p>
        <div className="mt-1 flex items-center gap-3 font-mono text-[11px] text-muted-foreground">
          <span className="font-mono-tight text-foreground/80">
            {project.budget != null ? `$${project.budget.toLocaleString()}` : '—'}
          </span>
          <span>·</span>
          <span>{new Date(project.created_at).toISOString().slice(0, 10)}</span>
          <span>·</span>
          <span>#{project.id.slice(0, 6)}</span>
        </div>
      </div>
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
    </li>
  )
}
