import { NextResponse } from 'next/server'
import type { UserRole } from '@/lib/api/types'
import { getMockDb, setCurrentRoleUser } from '@/lib/mock/store'

const ROLE_COOKIE = 'ls_role'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ action: string[] }> },
) {
  const { action } = await params
  const endpoint = action.join('/')
  const db = getMockDb()

  if (endpoint === 'session') {
    return NextResponse.json({ data: { user: db.currentUser }, mode: 'mock' })
  }

  return NextResponse.json({ error: 'Unknown auth endpoint' }, { status: 404 })
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ action: string[] }> },
) {
  const { action } = await params
  const endpoint = action.join('/')
  const body = await request.json().catch(() => null)

  if (endpoint === 'login') {
    if (!body || typeof body.email !== 'string' || typeof body.password !== 'string') {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 })
    }
    const email = body.email.trim().toLowerCase()
    const db = getMockDb()

    // Admin login: distinguish Super Admin vs Institution Admin
    if (body.role === 'admin' || body.role === 'super_admin' || email === 'admin@learnsphere.edu') {
      if (email === 'admin@learnsphere.edu' || email === 'superadmin@learnsphere.edu') {
        const user = setCurrentRoleUser('super_admin', email, 'Super Admin')
        const response = NextResponse.json({
          data: { user, token: 'mock-jwt-super_admin-token' },
          mode: 'mock',
        })
        response.cookies.set(ROLE_COOKIE, 'super_admin', {
          path: '/',
          httpOnly: true,
          sameSite: 'lax',
          maxAge: 60 * 60 * 24,
        })
        return response
      }

      const matchedAdmin = db.adminUsers.find(
        (u) => u.role === 'admin' && u.email.trim().toLowerCase() === email,
      )
      if (!matchedAdmin) {
        return NextResponse.json(
          { error: 'No administrator account found for this email address.' },
          { status: 401 },
        )
      }
      if (matchedAdmin.status !== 'Active') {
        return NextResponse.json(
          { error: 'This institution admin account is currently inactive.' },
          { status: 403 },
        )
      }
      const user = setCurrentRoleUser(
        'admin',
        matchedAdmin.email,
        matchedAdmin.name,
        matchedAdmin.institutionId,
      )
      const response = NextResponse.json({
        data: { user, token: 'mock-jwt-admin-token' },
        mode: 'mock',
      })
      response.cookies.set(ROLE_COOKIE, 'admin', {
        path: '/',
        httpOnly: true,
        sameSite: 'lax',
        maxAge: 60 * 60 * 24,
      })
      return response
    }

    const role = (['student', 'instructor'].includes(body.role)
      ? body.role
      : 'student') as UserRole
    const user = setCurrentRoleUser(role, email)
    const response = NextResponse.json({
      data: { user, token: `mock-jwt-${role}-token` },
      mode: 'mock',
    })
    response.cookies.set(ROLE_COOKIE, role, {
      path: '/',
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 60 * 60 * 24,
    })
    return response
  }

  if (endpoint === 'register') {
    if (
      !body ||
      typeof body.name !== 'string' ||
      typeof body.email !== 'string' ||
      typeof body.password !== 'string'
    ) {
      return NextResponse.json({ error: 'Name, email, and password are required.' }, { status: 400 })
    }
    if (body.role === 'admin' || body.role === 'super_admin') {
      return NextResponse.json(
        {
          error:
            'Admin accounts cannot be self-registered. Please sign in with your backend-issued credentials.',
        },
        { status: 403 },
      )
    }
    const role = (['student', 'instructor'].includes(body.role)
      ? body.role
      : 'student') as UserRole
    const user = setCurrentRoleUser(role, body.email, body.name)
    if (role === 'student') {
      const db = getMockDb()
      db.studentProfile.name = body.name
      db.studentProfile.email = body.email
    }
    const response = NextResponse.json(
      { data: { user, token: `mock-jwt-${role}-token` }, mode: 'mock' },
      { status: 201 },
    )
    response.cookies.set(ROLE_COOKIE, role, {
      path: '/',
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 60 * 60 * 24,
    })
    return response
  }

  if (endpoint === 'forgot-password') {
    if (!body || typeof body.email !== 'string') {
      return NextResponse.json({ error: 'Please provide your email address.' }, { status: 400 })
    }
    return NextResponse.json({
      data: {
        sent: true,
        message: 'Password reset instructions prepared for your account.',
        resetTokenPreview: 'LS-RESET-9482',
      },
      mode: 'mock',
    })
  }

  if (endpoint === 'reset-password') {
    if (!body || typeof body.newPassword !== 'string' || body.newPassword.length < 8) {
      return NextResponse.json(
        { error: 'New password must be at least 8 characters long.' },
        { status: 400 },
      )
    }
    return NextResponse.json({
      data: {
        reset: true,
        message: 'Password updated successfully. You can now sign in.',
      },
      mode: 'mock',
    })
  }

  if (endpoint === 'logout') {
    const response = NextResponse.json({ data: { loggedOut: true }, mode: 'mock' })
    response.cookies.set(ROLE_COOKIE, '', {
      path: '/',
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 0,
    })
    return response
  }

  return NextResponse.json({ error: 'Unknown auth endpoint' }, { status: 404 })
}
