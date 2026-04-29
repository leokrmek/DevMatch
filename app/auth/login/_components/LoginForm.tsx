'use client'

import { useState, useTransition } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Link from 'next/link'
import { signIn } from '@/app/auth/actions'

const schema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

type FormValues = z.infer<typeof schema>

const inputClass =
  'w-full rounded-md border border-border bg-background px-3 py-2.5 font-mono text-[13px] text-foreground transition-colors placeholder:text-muted-foreground/70 focus:border-primary/60 focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-50'

const labelClass =
  'flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground'

export function LoginForm() {
  const [serverError, setServerError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) })

  const onSubmit = (data: FormValues) => {
    setServerError(null)
    startTransition(async () => {
      const result = await signIn(data)
      if (result?.error) setServerError(result.error)
    })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="space-y-1.5">
        <label htmlFor="email" className={labelClass}>
          <span>Email</span>
          {errors.email && <span className="text-destructive">{errors.email.message}</span>}
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          {...register('email')}
          className={inputClass}
          disabled={isPending}
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="password" className={labelClass}>
          <span>Password</span>
          {errors.password && <span className="text-destructive">{errors.password.message}</span>}
        </label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          {...register('password')}
          className={inputClass}
          disabled={isPending}
        />
      </div>

      {serverError && (
        <div className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2.5 text-[13px] text-destructive">
          <span className="mt-0.5 font-mono text-[11px]">!</span>
          <span>{serverError}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-md bg-primary px-4 py-2.5 text-[13px] font-medium text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-[0_8px_24px_-8px_hsl(var(--primary)/0.6)] disabled:opacity-50"
      >
        {isPending ? 'Signing in…' : 'Sign in'}
      </button>

      <div className="flex items-center justify-between border-t border-border pt-4">
        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
          no account?
        </span>
        <Link
          href="/auth/register"
          className="inline-flex items-center gap-1 text-[13px] font-medium text-foreground transition-colors hover:text-primary"
        >
          Create one
          <span className="font-mono text-[11px]">→</span>
        </Link>
      </div>
    </form>
  )
}
