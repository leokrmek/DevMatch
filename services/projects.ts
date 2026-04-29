import { createClient } from '@/lib/supabase/server'
import type { Project } from '@/types'

export type CreateProjectInput = Pick<Project, 'title' | 'description' | 'budget' | 'deadline'>

export async function getProjects(): Promise<{ data: Project[]; error: string | null }> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .eq('status', 'open')
    .order('created_at', { ascending: false })

  if (error) return { data: [], error: error.message }
  return { data, error: null }
}

export async function getEmployerProjects(
  employerId: string
): Promise<{ data: Project[]; error: string | null }> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .eq('employer_id', employerId)
    .order('created_at', { ascending: false })

  if (error) return { data: [], error: error.message }
  return { data, error: null }
}

export async function getProjectById(
  id: string
): Promise<{ data: Project | null; error: string | null }> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .eq('id', id)
    .single()

  if (error) return { data: null, error: error.message }
  return { data, error: null }
}

export async function createProject(
  employerId: string,
  input: CreateProjectInput
): Promise<{ data: Project | null; error: string | null }> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('projects')
    .insert({ ...input, employer_id: employerId })
    .select()
    .single()

  if (error) return { data: null, error: error.message }
  return { data, error: null }
}
