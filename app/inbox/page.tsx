import { requireAuth } from '@/lib/auth'
import { getThreadsForUser } from '@/services/messaging'
import { ThreadList } from '@/components/inbox/ThreadList'
import { PageHeader } from '@/components/ui/PageHeader'

export const metadata = { title: 'Inbox — DevMatch' }

export default async function InboxPage() {
  const user = await requireAuth()
  const { data: threads } = await getThreadsForUser(user.id)

  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <PageHeader
        title="Inbox"
        badge="Messages"
        description="Conversations with your project partners."
        action={
          <span className="inline-flex items-center gap-1.5 rounded-md border border-border-strong bg-surface-1 px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
            {threads.length} {threads.length === 1 ? 'thread' : 'threads'}
          </span>
        }
      />

      <div className="mt-8 overflow-hidden rounded-lg border border-border bg-card">
        <ThreadList threads={threads} currentUserId={user.id} />
      </div>
    </div>
  )
}
