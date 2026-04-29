import { NextResponse } from 'next/server'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import type { UserRole } from '@/types'

export type CurrentUser = {
  id: string
  email: string
  role: UserRole | null
  name: string | null
  avatar_url: string | null
}

/**
 * Single source of truth for the current user.
 * One Supabase client instance — validates session via auth.getUser(),
 * then fetches role exclusively from public.users (never user_metadata).
 */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const supabase = await createClient()

  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) return null

  const { data } = await supabase
    .from('users')
    .select('role, name, avatar_url')
    .eq('id', user.id)
    .single()

  return {
    id: user.id,
    email: user.email ?? '',
    role: (data?.role as UserRole) ?? null,
    name: data?.name ?? null,
    avatar_url: data?.avatar_url ?? null,
  }
}

/**
 * For Server Component pages.
 * Redirects to /auth/login if not authenticated.
 */
export async function requireAuth(): Promise<CurrentUser> {
  const user = await getCurrentUser()
  if (!user) redirect('/auth/login')
  return user
}

/**
 * For Server Component pages.
 * Redirects to / if authenticated but wrong role.
 */
export async function requireRole(role: UserRole): Promise<CurrentUser> {
  const user = await requireAuth()
  if (user.role !== role) redirect('/')
  return user
}

/**
 * For API Route Handlers.
 * Returns { user, error: null } on success, or { user: null, error: NextResponse } on failure.
 * Usage: const { user, error } = await requireApiRole('employer'); if (error) return error;
 */
export async function requireApiRole(
  role: UserRole
): Promise<
  | { user: CurrentUser; error: null }
  | { user: null; error: NextResponse }
> {
  const user = await getCurrentUser()

  if (!user) {
    return {
      user: null,
      error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
    }
  }

  if (user.role !== role) {
    return {
      user: null,
      error: NextResponse.json({ error: 'Forbidden' }, { status: 403 }),
    }
  }

  return { user, error: null }
}
