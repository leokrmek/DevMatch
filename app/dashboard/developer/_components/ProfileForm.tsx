'use client'

import { useState, useTransition } from 'react'
import type { ProfileInput } from '@/services/profiles'

interface Props {
  initial: ProfileInput | null
}

const inputClass =
  'w-full rounded-md border border-border bg-background px-3 py-2.5 font-mono text-[13px] text-foreground transition-colors placeholder:text-muted-foreground/70 focus:border-primary/60 focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-50'

const labelClass =
  'flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground'

export function ProfileForm({ initial }: Props) {
  const [bio, setBio] = useState(initial?.bio ?? '')
  const [skills, setSkills] = useState(initial?.skills.join(', ') ?? '')
  const [githubUrl, setGithubUrl] = useState(initial?.github_url ?? '')
  const [portfolioUrl, setPortfolioUrl] = useState(initial?.portfolio_url ?? '')
  const [serverError, setServerError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [isPending, startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setServerError(null)
    setSuccess(false)

    const skillsArray = skills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)

    startTransition(async () => {
      const res = await fetch('/api/developer/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bio: bio || null,
          skills: skillsArray,
          github_url: githubUrl || null,
          portfolio_url: portfolioUrl || null,
        }),
      })

      const json = await res.json()
      if (!res.ok) {
        setServerError(json.error ?? 'Something went wrong')
      } else {
        setSuccess(true)
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-1.5">
        <label htmlFor="bio" className={labelClass}>
          <span>Bio</span>
          <span className="font-sans text-[10px] normal-case tracking-normal text-muted-foreground/60">
            {bio.length} chars
          </span>
        </label>
        <textarea
          id="bio"
          rows={3}
          placeholder="// Tell employers about yourself"
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          disabled={isPending}
          className={`${inputClass} resize-none`}
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="skills" className={labelClass}>
          <span>Skills</span>
          <span className="font-sans text-[10px] normal-case tracking-normal text-muted-foreground/60">
            comma-separated
          </span>
        </label>
        <input
          id="skills"
          type="text"
          placeholder="React, TypeScript, Node.js, PostgreSQL"
          value={skills}
          onChange={(e) => setSkills(e.target.value)}
          disabled={isPending}
          className={inputClass}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="github_url" className={labelClass}>
            <span>GitHub</span>
          </label>
          <input
            id="github_url"
            type="url"
            placeholder="https://github.com/username"
            value={githubUrl}
            onChange={(e) => setGithubUrl(e.target.value)}
            disabled={isPending}
            className={inputClass}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="portfolio_url" className={labelClass}>
            <span>Portfolio</span>
          </label>
          <input
            id="portfolio_url"
            type="url"
            placeholder="https://yoursite.com"
            value={portfolioUrl}
            onChange={(e) => setPortfolioUrl(e.target.value)}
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
          Profile saved.
        </div>
      )}

      <div className="flex items-center justify-between border-t border-border pt-5">
        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
          {'// unsaved changes will be lost'}
        </span>
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-[13px] font-medium text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-[0_8px_24px_-8px_hsl(var(--primary)/0.6)] disabled:opacity-50"
        >
          {isPending ? 'Saving…' : 'Save profile'}
          <span className="font-mono text-[11px] opacity-70">⏎</span>
        </button>
      </div>
    </form>
  )
}
