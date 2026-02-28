import { type NextRequest, NextResponse } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'

export async function middleware(request: NextRequest) {
  const response = await updateSession(request)

  // Auth protection logic
  const { pathname } = request.nextUrl

  const protectedRoutes = ['/dashboard', '/onboarding', '/settings']
  const authRoutes = ['/login', '/auth-error']

  const isProtected = protectedRoutes.some((route) => pathname.startsWith(route))
  const isAuthRoute = authRoutes.some((route) => pathname.startsWith(route))

  // Check auth status via cookie
  const hasAuthCookie = request.cookies.has('sb-access-token')

  if (isProtected && !hasAuthCookie) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  if (isAuthRoute && hasAuthCookie) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  return response
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
