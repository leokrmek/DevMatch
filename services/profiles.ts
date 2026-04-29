import { createClient } from '@/lib/supabase/server'

export type DeveloperProfileData = {
  id: string
  name: string
  email: string
  bio: string | null
  skills: string[]
  github_url: string | null
  portfolio_url: string | null
}

export type ProfileInput = {
  bio: string | null
  skills: string[]
  github_url: string | null
  portfolio_url: string | null
}

export async function getOwnProfile(
  userId: string
): Promise<{ data: ProfileInput | null; error: string | null }> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('developer_profiles')
    .select('bio, skills, github_url, portfolio_url')
    .eq('user_id', userId)
    .single()

  if (error && error.code !== 'PGRST116') return { data: null, error: error.message }
  if (!data) return { data: null, error: null }

  return {
    data: {
      bio: data.bio ?? null,
      skills: data.skills ?? [],
      github_url: data.github_url ?? null,
      portfolio_url: data.portfolio_url ?? null,
    },
    error: null,
  }
}

export async function upsertDeveloperProfile(
  userId: string,
  input: ProfileInput
): Promise<{ error: string | null }> {
  const supabase = await createClient()

  const { error } = await supabase
    .from('developer_profiles')
    .upsert({ user_id: userId, ...input }, { onConflict: 'user_id' })

  if (error) return { error: error.message }
  return { error: null }
}

export async function getDeveloperProfile(
  userId: string
): Promise<{ data: DeveloperProfileData | null; error: string | null }> {
  const supabase = await createClient()

  const { data: user, error: userError } = await supabase
    .from('users')
    .select('id, name, email')
    .eq('id', userId)
    .eq('role', 'developer')
    .single()

  if (userError || !user) return { data: null, error: 'Developer not found' }

  const { data: profile } = await supabase
    .from('developer_profiles')
    .select('bio, skills, github_url, portfolio_url')
    .eq('user_id', userId)
    .single()

  return {
    data: {
      id: user.id,
      name: user.name,
      email: user.email,
      bio: profile?.bio ?? null,
      skills: profile?.skills ?? [],
      github_url: profile?.github_url ?? null,
      portfolio_url: profile?.portfolio_url ?? null,
    },
    error: null,
  }
}
