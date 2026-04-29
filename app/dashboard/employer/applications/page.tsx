import Link from 'next/link'
import { requireRole } from '@/lib/auth'
import { EmployerApplicationsList } from '../_components/EmployerApplicationsList'
import { PageHeader } from '@/components/ui/PageHeader'

export default async function EmployerApplicationsPage() {
  await requireRole('employer')

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <PageHeader
        title="Applications"
        badge="Employer"
        description="Review, accept, or reject developers who applied to your projects."
        action={
          <Link
            href="/dashboard/employer"
            className="inline-flex items-center gap-1 rounded-md border border-border-strong bg-surface-1 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground"
          >
            ← dashboard
          </Link>
        }
      />

      <div className="mt-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
          {'// all applications'}
        </p>
        <div className="mt-5">
          <EmployerApplicationsList />
        </div>
      </div>
    </div>
  )
}
