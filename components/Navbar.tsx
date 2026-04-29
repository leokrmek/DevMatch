import Link from 'next/link'
import { getCurrentUser } from '@/lib/auth'
import { signOut } from '@/app/auth/actions'
import { NavLinks } from '@/components/NavLinks'

export async function Navbar() {
  const user = await getCurrentUser()

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/85 backdrop-blur-xl">
      <nav className="mx-auto flex h-12 max-w-7xl items-center justify-between px-5">
        {/* Left: wordmark + nav */}
        <div className="flex items-center gap-7">
          <Link
            href="/"
            className="group flex items-center gap-2 font-mono text-[13px] font-medium tracking-tight text-foreground"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-sm border border-border-strong bg-surface-1 text-primary transition-colors group-hover:border-primary/60">
              <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 5l-2 3 2 3M13 5l2 3-2 3M9 3l-2 10" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <span className="text-muted-foreground transition-colors group-hover:text-foreground">dev</span>
            <span className="text-foreground/30">/</span>
            <span>match</span>
          </Link>

          <NavLinks role={user?.role ?? undefined} />
        </div>

        {/* Right: user / auth */}
        <div className="flex items-center gap-1">
          {user ? (
            <>
              <Link
                href={user.role ? `/dashboard/${user.role}` : '/'}
                className="hidden items-center gap-2 rounded-md px-2 py-1 text-[13px] text-muted-foreground transition-colors hover:bg-surface-1 hover:text-foreground sm:flex"
              >
                {user.avatar_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.avatar_url}
                    alt=""
                    className="h-5 w-5 rounded-sm object-cover ring-1 ring-border-strong"
                  />
                ) : (
                  <span className="flex h-5 w-5 items-center justify-center rounded-sm bg-primary/15 font-mono text-[10px] font-semibold uppercase text-primary ring-1 ring-primary/30">
                    {(user.name ?? user.email).charAt(0)}
                  </span>
                )}
                <span className="font-mono text-[12px]">{user.name ?? user.email}</span>
              </Link>
              <form action={signOut}>
                <button
                  type="submit"
                  className="rounded-md px-2 py-1 text-[12px] text-muted-foreground transition-colors hover:bg-surface-1 hover:text-foreground"
                >
                  Log out
                </button>
              </form>
            </>
          ) : (
            <>
              <Link
                href="/auth/login"
                className="rounded-md px-3 py-1.5 text-[13px] text-muted-foreground transition-colors hover:text-foreground"
              >
                Sign in
              </Link>
              <Link
                href="/auth/register"
                className="group inline-flex items-center gap-1.5 rounded-md border border-border-strong bg-surface-1 px-3 py-1.5 text-[13px] font-medium text-foreground transition-all hover:border-primary/60 hover:bg-primary/10 hover:text-primary"
              >
                Get started
                <span className="font-mono text-[11px] text-muted-foreground transition-colors group-hover:text-primary">↗</span>
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  )
}
