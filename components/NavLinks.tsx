'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { InboxLink } from '@/components/InboxLink'

type Props = {
  role?: string
}

export function NavLinks({ role }: Props) {
  const pathname = usePathname()

  function linkClass(href: string) {
    const isActive = pathname === href || pathname.startsWith(href + '/')
    return `relative px-2.5 py-1 text-[13px] transition-colors ${
      isActive
        ? 'text-foreground'
        : 'text-muted-foreground hover:text-foreground'
    }`
  }

  function ActiveDot({ href }: { href: string }) {
    const isActive = pathname === href || pathname.startsWith(href + '/')
    if (!isActive) return null
    return (
      <span className="absolute inset-x-2.5 -bottom-[13px] h-px bg-primary" aria-hidden />
    )
  }

  return (
    <div className="hidden items-center gap-0.5 sm:flex">
      {role && (
        <Link href={`/dashboard/${role}`} className={linkClass(`/dashboard/${role}`)}>
          Dashboard
          <ActiveDot href={`/dashboard/${role}`} />
        </Link>
      )}

      <Link href="/projects" className={linkClass('/projects')}>
        Browse
        <ActiveDot href="/projects" />
      </Link>

      {role === 'employer' && (
        <>
          <Link href="/dashboard/employer/projects" className={linkClass('/dashboard/employer/projects')}>
            Projects
            <ActiveDot href="/dashboard/employer/projects" />
          </Link>
          <Link href="/dashboard/employer/applications" className={linkClass('/dashboard/employer/applications')}>
            Applications
            <ActiveDot href="/dashboard/employer/applications" />
          </Link>
        </>
      )}

      {role === 'developer' && (
        <Link href="/dashboard/developer/applications" className={linkClass('/dashboard/developer/applications')}>
          Applications
          <ActiveDot href="/dashboard/developer/applications" />
        </Link>
      )}

      {role && <InboxLink />}
    </div>
  )
}
