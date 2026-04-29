import Link from 'next/link'
import { LoginForm } from './_components/LoginForm'

export default function LoginPage() {
  return (
    <div className="relative flex min-h-[calc(100vh-3rem)] items-center justify-center px-4 py-12">
      {/* Backdrop */}
      <div className="absolute inset-0 -z-10 grid-bg opacity-25" />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(50%_40%_at_50%_30%,hsl(239_84%_67%/0.12),transparent_70%)]" />

      <div className="w-full max-w-[400px]">
        {/* breadcrumb */}
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:text-foreground"
        >
          ← back to home
        </Link>

        <div className="rounded-lg border border-border bg-card">
          <div className="border-b border-border px-6 py-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
              auth/login
            </p>
            <h1 className="mt-1 text-[20px] font-semibold tracking-tight text-foreground">
              Welcome back
            </h1>
          </div>
          <div className="px-6 py-6">
            <LoginForm />
          </div>
        </div>

        <p className="mt-5 text-center font-mono text-[11px] text-muted-foreground">
          devmatch · operational marketplace
        </p>
      </div>
    </div>
  )
}
