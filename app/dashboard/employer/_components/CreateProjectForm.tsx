'use client'

import { useState, useTransition } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const schema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  budget: z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? null : Number(v)),
    z.number().positive('Must be a positive number').nullable()
  ),
  deadline: z.preprocess(
    (v) => (v === '' ? null : v),
    z.string().nullable()
  ),
})

type FormValues = z.infer<typeof schema>

const inputClass =
  'w-full rounded-md border border-border bg-background px-3 py-2.5 font-mono text-[13px] text-foreground transition-colors placeholder:text-muted-foreground/70 focus:border-primary/60 focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-50'

const labelClass =
  'flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground'

export function CreateProjectForm() {
  const [serverError, setServerError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [isPending, startTransition] = useTransition()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { budget: null, deadline: null },
  })

  const onSubmit = (data: FormValues) => {
    setServerError(null)
    setSuccess(false)
    startTransition(async () => {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const json = await res.json()
      if (!res.ok) {
        setServerError(json.error ?? 'Something went wrong')
      } else {
        setSuccess(true)
        reset()
      }
    })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-1.5">
        <label htmlFor="title" className={labelClass}>
          <span>Title</span>
          {errors.title && <span className="text-destructive">{errors.title.message}</span>}
        </label>
        <input
          id="title"
          type="text"
          placeholder="React Developer for SaaS App"
          {...register('title')}
          disabled={isPending}
          className={inputClass}
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="description" className={labelClass}>
          <span>Description</span>
          {errors.description && <span className="text-destructive">{errors.description.message}</span>}
        </label>
        <textarea
          id="description"
          rows={4}
          placeholder="// scope, responsibilities, expectations"
          {...register('description')}
          disabled={isPending}
          className={`${inputClass} resize-none`}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="budget" className={labelClass}>
            <span>Budget</span>
            <span className="font-sans text-[10px] normal-case tracking-normal text-muted-foreground/60">USD</span>
          </label>
          <input
            id="budget"
            type="number"
            min={0}
            placeholder="5000"
            {...register('budget')}
            disabled={isPending}
            className={inputClass}
          />
          {errors.budget && <p className="text-[11px] text-destructive">{errors.budget.message}</p>}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="deadline" className={labelClass}>
            <span>Deadline</span>
          </label>
          <input
            id="deadline"
            type="date"
            {...register('deadline')}
            disabled={isPending}
            className={inputClass}
          />
        </div>
      </div>

      {serverError && (
        <div className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2.5 text-[13px] text-destructive">
          <span className="font-mono text-[11px]">!</span>
          <span>{serverError}</span>
        </div>
      )}
      {success && (
        <div className="flex items-center gap-2 rounded-md border border-success/40 bg-success/10 px-3 py-2.5 text-[13px] text-success">
          <span className="font-mono text-[11px]">✓</span>
          Project created.
        </div>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-md bg-primary px-4 py-2.5 text-[13px] font-medium text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-[0_8px_24px_-8px_hsl(var(--primary)/0.6)] disabled:opacity-50"
      >
        {isPending ? 'Publishing…' : 'Publish project'}
      </button>
    </form>
  )
}
