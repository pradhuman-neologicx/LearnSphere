import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const ROLE_COOKIE = 'ls_role'

export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl
  const role = request.cookies.get(ROLE_COOKIE)?.value

  const isAdminRole = role === 'admin' || role === 'super_admin'

  // Admin Login & Admin Console
  if (pathname === '/admin/login') {
    if (isAdminRole) {
      return NextResponse.redirect(new URL('/admin', request.url))
    }
    return NextResponse.next()
  }

  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    if (!isAdminRole) {
      return NextResponse.redirect(new URL('/admin/login', request.url))
    }
    // Institution Admin cannot access Institutions, Configuration, or Settings
    if (
      role === 'admin' &&
      (pathname.startsWith('/admin/institutions') ||
        pathname.startsWith('/admin/configuration') ||
        pathname.startsWith('/admin/masters') ||
        pathname.startsWith('/admin/settings'))
    ) {
      return NextResponse.redirect(new URL('/admin', request.url))
    }
    return NextResponse.next()
  }

  // Student Portal
  if (pathname === '/student' || pathname.startsWith('/student/')) {
    if (role !== 'student') {
      return NextResponse.redirect(new URL('/login?portal=student', request.url))
    }
    return NextResponse.next()
  }

  // Instructor Portal
  if (
    pathname === '/instructor' ||
    pathname.startsWith('/instructor/') ||
    pathname === '/instucture'
  ) {
    if (role !== 'instructor') {
      return NextResponse.redirect(new URL('/login?portal=instructor', request.url))
    }
    return NextResponse.next()
  }

  // Website Login: if already signed in as student or instructor (without switching portal), send to their dashboard
  if (pathname === '/login') {
    const requestedPortal = searchParams.get('portal')
    if (role === 'student' && (!requestedPortal || requestedPortal === 'student')) {
      return NextResponse.redirect(new URL('/student/dashboard', request.url))
    }
    if (role === 'instructor' && (!requestedPortal || requestedPortal === 'instructor')) {
      return NextResponse.redirect(new URL('/instructor', request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/student/:path*',
    '/instructor/:path*',
    '/instucture',
    '/login',
  ],
}
