import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  // Refresh session — must stay in sync with the response cookies
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet: { name: string; value: string; options?: Record<string, unknown> }[]) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // getUser() validates the session token server-side (never trust getSession() alone)
  const { data: { user } } = await supabase.auth.getUser()
  const { pathname } = request.nextUrl

  // Fetch role from public.users — single source of truth, not JWT metadata
  let role: string | undefined
  if (user) {
    const { data: userRecord } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single()
    role = userRecord?.role ?? undefined
  }

  // Redirect authenticated users away from auth pages
  if (user && pathname.startsWith('/auth/')) {
    return NextResponse.redirect(new URL(`/dashboard/${role}`, request.url))
  }

  // Protect all dashboard and inbox routes — must be authenticated
  if (!user && (pathname.startsWith('/dashboard') || pathname.startsWith('/inbox'))) {
    return NextResponse.redirect(new URL('/auth/login', request.url))
  }

  // Role-based dashboard isolation
  if (user && pathname.startsWith('/dashboard/employer') && role !== 'employer') {
    return NextResponse.redirect(new URL(`/dashboard/${role}`, request.url))
  }
  if (user && pathname.startsWith('/dashboard/developer') && role !== 'developer') {
    return NextResponse.redirect(new URL(`/dashboard/${role}`, request.url))
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
