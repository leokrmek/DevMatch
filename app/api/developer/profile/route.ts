import { NextResponse } from 'next/server'
import { z } from 'zod'
import { requireApiRole } from '@/lib/auth'
import { upsertDeveloperProfile } from '@/services/profiles'

const schema = z.object({
  bio: z.preprocess((v) => (v === '' ? null : v), z.string().nullable()),
  skills: z.array(z.string()),
  github_url: z.preprocess((v) => (v === '' ? null : v), z.string().url('Invalid GitHub URL').nullable()),
  portfolio_url: z.preprocess((v) => (v === '' ? null : v), z.string().url('Invalid portfolio URL').nullable()),
})

export async function POST(request: Request) {
  const { user, error } = await requireApiRole('developer')
  if (error) return error

  const body = await request.json()
  const parsed = schema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 })
  }

  const { error: serviceError } = await upsertDeveloperProfile(user.id, parsed.data)
  if (serviceError) return NextResponse.json({ error: serviceError }, { status: 500 })

  return NextResponse.json({ success: true })
}
