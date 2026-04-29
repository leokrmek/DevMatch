'use client'

import { useState, useTransition } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Link from 'next/link'
import { signUp } from '@/app/auth/actions'

const schema = z.object({
  name: z.string().min(2, 'Min 2 characters'),
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Min 8 characters'),
  role: z.enum(['employer', 'developer'], { required_error: 'Select a role' }),
})

type FormValues = z.infer<typeof schema>

const inputClass =
  'w-full rounded-md border border-border bg-background px-3 py-2.5 font-mono text-[13px] text-foreground transition-colors placeholder:text-muted-foreground/70 focus:border-primary/60 focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-50'

const labelClass =
  'flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground'

export function RegisterForm() {
  const [serverError, setServerError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) })

  const selectedRole = watch('role')

  const onSubmit = (data: FormValues) => {
    setServerError(null)
    startTransition(async () => {
      const result = await signUp(data)
      if (result?.error) setServerError(result.error)
    })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {/* Role selector */}
      <div className="space-y-1.5">
        <label className={labelClass}>
          <span>Role</span>
          {errors.role && <span className="text-destructive">{errors.role.message}</span>}
        </label>
        <div className="grid grid-cols-2 gap-2">
          {(['developer', 'employer'] as const).map((r) => (
            <label
              key={r}
              className={`group relative flex cursor-pointer items-center justify-between rounded-md border px-3 py-3 text-[13px] transition-all ${
                selectedRole === r
                  ? 'border-primary/60 bg-primary/10 text-foreground'
                  : 'border-border bg-background text-muted-foreground hover:border-border-strong hover:bg-surface-1 hover:text-foreground'
              }`}
            >
              <input {...register('role')} type="radio" value={r} className="sr-only" />
              <span className="font-medium capitalize">{r}</span>
              <span
                className={`flex h-3.5 w-3.5 items-center justify-center rounded-sm border transition-colors ${
                  selectedRole === r
                    ? 'border-primary bg-primary'
                    : 'border-border-strong bg-background'
                }`}
              >
                {selectedRole === r && (
                  <svg viewBox="0 0 10 10" className="h-2 w-2 text-primary-foreground" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M2 5l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </span>
            </label>
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="name" className={labelClass}>
          <span>Full name</span>
          {errors.name && <span className="text-destructive">{errors.name.message}</span>}
        </label>
        <input
          id="name"
          type="text"
          autoComplete="name"
          placeholder="Jane Smith"
          {...register('name')}
          className={inputClass}
          disabled={isPending}
        />
      </div>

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
          autoComplete="new-password"
          placeholder="min. 8 characters"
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
        {isPending ? 'Creating account…' : 'Create account'}
      </button>

      <div className="flex items-center justify-between border-t border-border pt-4">
        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
          have an account?
        </span>
        <Link
          href="/auth/login"
          className="inline-flex items-center gap-1 text-[13px] font-medium text-foreground transition-colors hover:text-primary"
        >
          Sign in
          <span className="font-mono text-[11px]">→</span>
        </Link>
      </div>
    </form>
  )
}
