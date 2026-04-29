'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

export function InboxLink() {
  const pathname = usePathname()
  const [unread, setUnread] = useState(0)
  const isActive = pathname === '/inbox' || pathname.startsWith('/inbox/')

  useEffect(() => {
    let cancelled = false

    async function check() {
      try {
        const res = await fetch('/api/unread-count')
        if (!res.ok || cancelled) return
        const { count } = await res.json()
        if (!cancelled) setUnread(count ?? 0)
      } catch {
        // silently ignore — non-critical UI
      }
    }

    check()
    const id = setInterval(check, 10_000)
    return () => {
      cancelled = true
      clearInterval(id)
    }
  }, [])

  return (
    <Link
      href="/inbox"
      className={`relative inline-flex items-center gap-1.5 px-2.5 py-1 text-[13px] transition-colors ${
        isActive ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
      }`}
    >
      Inbox
      {unread > 0 && (
        <span className="inline-flex min-w-[18px] items-center justify-center rounded-sm bg-primary/15 px-1 font-mono text-[10px] font-medium text-primary ring-1 ring-primary/40">
          {unread > 99 ? '99+' : unread}
        </span>
      )}
      {isActive && (
        <span className="absolute inset-x-2.5 -bottom-[13px] h-px bg-primary" aria-hidden />
      )}
    </Link>
  )
}
