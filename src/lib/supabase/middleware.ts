import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

/**
 * Refreshes the Supabase auth session and enforces role-based routing.
 *
 * Routing rules:
 *  - Unauthenticated users are redirected to /login
 *  - "/" redirects to /kid/dashboard or /parent/dashboard based on role
 *  - /parent/* is blocked for kids (redirects to /kid/dashboard)
 *  - /kid/* is blocked for parents (redirects to /parent/dashboard)
 *  - /leaderboard is accessible to all authenticated users
 *  - /login is accessible to everyone (unauthenticated users stay here)
 */
export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // IMPORTANT: Do not write any logic between createServerClient and
  // supabase.auth.getUser(). A simple mistake could make it very hard to
  // debug issues with users being randomly logged out.

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { pathname } = request.nextUrl

  // ------------------------------------------------------------------
  // Public route: /login
  // ------------------------------------------------------------------
  if (pathname === '/login') {
    // If user is already logged in, redirect away from login page
    if (user) {
      const role = await getUserRole(supabase, user.id)
      const dashboard = role === 'parent' ? '/parent/dashboard' : '/kid/dashboard'
      const url = request.nextUrl.clone()
      url.pathname = dashboard
      return NextResponse.redirect(url)
    }
    return supabaseResponse
  }

  // ------------------------------------------------------------------
  // All other routes require authentication
  // ------------------------------------------------------------------
  if (!user) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  // ------------------------------------------------------------------
  // Role-based routing
  // ------------------------------------------------------------------
  const role = await getUserRole(supabase, user.id)

  // Root path: redirect to role-specific dashboard
  if (pathname === '/') {
    const url = request.nextUrl.clone()
    url.pathname = role === 'parent' ? '/parent/dashboard' : '/kid/dashboard'
    return NextResponse.redirect(url)
  }

  // /leaderboard is accessible by all authenticated users
  if (pathname.startsWith('/leaderboard')) {
    return supabaseResponse
  }

  // Block kids from parent routes
  if (pathname.startsWith('/parent') && role !== 'parent') {
    const url = request.nextUrl.clone()
    url.pathname = '/kid/dashboard'
    return NextResponse.redirect(url)
  }

  // Block parents from kid routes
  if (pathname.startsWith('/kid') && role !== 'kid') {
    const url = request.nextUrl.clone()
    url.pathname = '/parent/dashboard'
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}

/**
 * Fetches the role of the authenticated user from the profiles table.
 * Falls back to 'kid' if the profile is not found.
 */
async function getUserRole(
  supabase: ReturnType<typeof createServerClient>,
  userId: string
): Promise<'parent' | 'kid'> {
  const { data } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', userId)
    .single()

  return (data?.role as 'parent' | 'kid') ?? 'kid'
}
