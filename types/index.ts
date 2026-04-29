export type UserRole = 'employer' | 'developer'

export interface User {
  id: string
  role: UserRole
  name: string
  email: string
  avatar_url: string | null
  created_at: string
}

export interface DeveloperProfile {
  id: string
  user_id: string
  bio: string | null
  skills: string[]
  experience_years: number | null
  portfolio_url: string | null
  github_url: string | null
}

export interface Project {
  id: string
  employer_id: string
  title: string
  description: string
  requirements: string[]
  budget: number | null
  deadline: string | null
  status: 'open' | 'closed'
  created_at: string
}

export interface Application {
  id: string
  project_id: string
  developer_id: string
  cover_letter: string | null
  status: 'pending' | 'accepted' | 'rejected'
  created_at: string
}
