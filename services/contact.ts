import { createClient } from '@/lib/supabase/server'

export type ContactInfo = {
  name: string
  email: string
  github_url: string | null
  portfolio_url: string | null
}

export async function getProjectContact(
  projectId: string,
  requesterId: string
): Promise<{ data: ContactInfo | null; error: string | null; forbidden?: boolean }> {
  const supabase = await createClient()

  // Fetch project to get employer_id
  const { data: project } = await supabase
    .from('projects')
    .select('employer_id')
    .eq('id', projectId)
    .single()

  if (!project) return { data: null, error: 'Project not found' }

  // Fetch the accepted application for this project
  const { data: accepted } = await supabase
    .from('applications')
    .select('developer_id')
    .eq('project_id', projectId)
    .eq('status', 'accepted')
    .single()

  if (!accepted) return { data: null, error: 'No accepted application for this project' }

  const isEmployer = requesterId === project.employer_id
  const isDeveloper = requesterId === accepted.developer_id

  if (!isEmployer && !isDeveloper) {
    return { data: null, error: 'Forbidden', forbidden: true }
  }

  // Employer requesting → return accepted developer's contact
  if (isEmployer) {
    const { data: devUser } = await supabase
      .from('users')
      .select('name, email')
      .eq('id', accepted.developer_id)
      .single()

    if (!devUser) return { data: null, error: 'Developer not found' }

    const { data: devProfile } = await supabase
      .from('developer_profiles')
      .select('github_url, portfolio_url')
      .eq('user_id', accepted.developer_id)
      .single()

    return {
      data: {
        name: devUser.name,
        email: devUser.email,
        github_url: devProfile?.github_url ?? null,
        portfolio_url: devProfile?.portfolio_url ?? null,
      },
      error: null,
    }
  }

  // Developer requesting → return employer's contact
  const { data: employerUser } = await supabase
    .from('users')
    .select('name, email')
    .eq('id', project.employer_id)
    .single()

  if (!employerUser) return { data: null, error: 'Employer not found' }

  return {
    data: {
      name: employerUser.name,
      email: employerUser.email,
      github_url: null,
      portfolio_url: null,
    },
    error: null,
  }
}
