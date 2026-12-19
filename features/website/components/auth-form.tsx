'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRight, CheckCircle2, KeyRound, ShieldCheck } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { authService } from '@/lib/api/services'
import type { UserRole } from '@/lib/api/types'
import { cn } from '@/lib/utils'

type AuthMode = 'login' | 'register' | 'forgot-password' | 'reset-password'

const ROLE_TARGETS: Record<UserRole, string> = {
  student: '/student/dashboard',
  instructor: '/instructor',
  admin: '/admin',
  super_admin: '/admin',
}

export function AuthForm({
  mode,
  initialRole = 'student',
}: {
  mode: AuthMode
  initialRole?: 'student' | 'instructor'
}) {
  const router = useRouter()
  const [role, setRole] = useState<UserRole>(initialRole)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [statusMessage, setStatusMessage] = useState('')
  const [resetPreviewToken, setResetPreviewToken] = useState('')

  const selectableRoles: UserRole[] = ['student', 'instructor']
  const effectiveRole: UserRole =
    role === 'admin' || role === 'super_admin' ? 'student' : role

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    setStatusMessage('')

    try {
      if (mode === 'login') {
        await authService.login({
          email: String(formData.get('email') ?? ''),
          password: String(formData.get('password') ?? ''),
          role: effectiveRole,
        })
        setStatusMessage(`Signed in as ${effectiveRole}. Redirecting to your portal…`)
        window.setTimeout(() => {
          router.push(ROLE_TARGETS[effectiveRole])
          router.refresh()
        }, 450)
        return
      }

      if (mode === 'register') {
        await authService.register({
          name: String(formData.get('name') ?? ''),
          email: String(formData.get('email') ?? ''),
          password: String(formData.get('password') ?? ''),
          role: effectiveRole,
        })
        setStatusMessage('Account created in demo mode. Opening your portal…')
        window.setTimeout(() => {
          router.push(ROLE_TARGETS[effectiveRole])
          router.refresh()
        }, 450)
        return
      }

      if (mode === 'forgot-password') {
        const res = await authService.forgotPassword({
          email: String(formData.get('email') ?? ''),
        })
        setStatusMessage(res.data.message)
        setResetPreviewToken(res.data.resetTokenPreview)
        return
      }

      const newPassword = String(formData.get('newPassword') ?? '')
      const confirmPassword = String(formData.get('confirmPassword') ?? '')
      if (newPassword !== confirmPassword) {
        setError('Passwords do not match.')
        setBusy(false)
        return
      }
      const res = await authService.resetPassword({
        token: String(formData.get('token') ?? 'LS-RESET-9482'),
        newPassword,
      })
      setStatusMessage(res.data.message)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setBusy(false)
    }
  }

  async function quickDemoLogin(selectedRole: UserRole) {
    setBusy(true)
    await authService.login({
      email: `${selectedRole}@learnsphere.edu`,
      password: 'demo-password-123',
      role: selectedRole,
    })
    router.push(ROLE_TARGETS[selectedRole])
    router.refresh()
  }

  const copy = {
    login: {
      eyebrow: 'Welcome Back',
      title: 'Sign in to LearnSphere',
      subtitle: 'Continue your courses, assessments, and live classes.',
      cta: 'Sign In',
    },
    register: {
      eyebrow: 'Get Started',
      title: 'Create your account',
      subtitle: 'Join thousands of learners building practical skills.',
      cta: 'Create Account',
    },
    'forgot-password': {
      eyebrow: 'Account Recovery',
      title: 'Forgot your password?',
      subtitle: 'Enter your email and we will generate a password reset link.',
      cta: 'Send Reset Link',
    },
    'reset-password': {
      eyebrow: 'Set New Password',
      title: 'Reset your password',
      subtitle: 'Choose a strong password with at least 8 characters.',
      cta: 'Update Password',
    },
  }[mode]

  return (
    <section className="py-10 sm:py-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid items-stretch gap-8 lg:grid-cols-12">
          {/* Left Context Card */}
          <div className="relative flex min-h-120 flex-col justify-between overflow-hidden rounded-3xl bg-foreground p-7 text-card shadow-sm sm:p-10 lg:col-span-5">
            <Image
              src="/images/auth-panel-bg.jpg"
              alt="Learner studying at a desk on a laptop in a modern learning studio"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 42vw"
              className="object-cover object-[center_45%]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(7, 29, 73, 0.94) 0%, rgba(7, 29, 73, 0.80) 36%, rgba(7, 29, 73, 0.30) 60%, rgba(7, 29, 73, 0.82) 82%, rgba(7, 29, 73, 0.96) 100%)',
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(90deg, rgba(7, 29, 73, 0.50) 0%, rgba(7, 29, 73, 0.15) 55%, rgba(7, 29, 73, 0) 100%)',
              }}
            />

            <div className="relative z-10">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-[#071d49]/80 px-3 py-1 text-xs font-semibold text-accent backdrop-blur-xs">
                <ShieldCheck className="size-3.5" /> Unified LMS Access
              </span>
              <h1
                className="mt-6 text-3xl font-bold tracking-tight text-white sm:text-4xl"
                style={{ textShadow: '0 2px 14px rgba(7, 29, 73, 0.55)' }}
              >
                One platform for learners, instructors &amp; institutions.
              </h1>
              <p
                className="mt-3 text-sm leading-relaxed text-white/90"
                style={{ textShadow: '0 1px 10px rgba(7, 29, 73, 0.65)' }}
              >
                Access your structured courses, live sessions, assessments, and certificates.
                Switch portals seamlessly in demo mode.
              </p>
            </div>

            <div className="relative z-10 mt-8 space-y-3 border-t border-white/25 pt-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-white/85">
                Instant Demo Portal Launch
              </p>
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
                {(['student', 'instructor'] as UserRole[]).map((demoRole) => (
                  <button
                    key={demoRole}
                    type="button"
                    disabled={busy}
                    onClick={() => quickDemoLogin(demoRole)}
                    className="flex items-center justify-between rounded-xl border border-white/25 bg-[#071d49]/80 px-4 py-3 text-left text-xs font-semibold text-white shadow-xs backdrop-blur-md transition-colors hover:border-white/40 hover:bg-[#071d49]/95"
                  >
                    <span className="capitalize">Enter as {demoRole}</span>
                    <ArrowRight className="size-3.5 text-accent" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Form Card */}
          <div className="flex items-center lg:col-span-7">
            <Card className="w-full p-6 sm:p-9">
              <p className="text-xs font-bold uppercase tracking-wider text-primary">
                {copy.eyebrow}
              </p>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                {copy.title}
              </h2>
              <p className="mt-1.5 text-sm text-muted-foreground">{copy.subtitle}</p>

              {(mode === 'login' || mode === 'register') && (
                <div className="mt-5">
                  <p className="mb-2 text-xs font-semibold text-muted-foreground">
                    Portal Role
                  </p>
                  <div className="grid grid-cols-2 gap-2 rounded-xl bg-muted p-1">
                    {selectableRoles.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setRole(item)}
                        className={cn(
                          'rounded-lg py-2 text-xs font-semibold capitalize transition-colors',
                          effectiveRole === item
                            ? 'bg-card text-primary shadow-xs'
                            : 'text-muted-foreground hover:text-foreground',
                        )}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                  <p className="mt-2 text-[11px] text-muted-foreground">
                    {mode === 'register'
                      ? 'Student and Instructor accounts can register here.'
                      : 'Choose Student or Instructor portal access.'}
                  </p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                {mode === 'register' ? (
                  <div>
                    <label htmlFor="auth-name" className="mb-1.5 block text-xs font-semibold">
                      Full Name
                    </label>
                    <Input id="auth-name" name="name" placeholder="Alex Morgan" required />
                  </div>
                ) : null}

                {mode !== 'reset-password' ? (
                  <div>
                    <label htmlFor="auth-email" className="mb-1.5 block text-xs font-semibold">
                      Email Address
                    </label>
                    <Input
                      key={`email-${effectiveRole}`}
                      id="auth-email"
                      name="email"
                      type="email"
                      defaultValue={
                        mode === 'login'
                          ? effectiveRole === 'instructor'
                            ? 'nadia.rahman@learnsphere.edu'
                            : 'alex.morgan@learnsphere.edu'
                          : ''
                      }
                      placeholder="you@example.com"
                      required
                    />
                  </div>
                ) : (
                  <div>
                    <label htmlFor="auth-token" className="mb-1.5 block text-xs font-semibold">
                      Reset Code
                    </label>
                    <Input
                      id="auth-token"
                      name="token"
                      defaultValue="LS-RESET-9482"
                      required
                    />
                  </div>
                )}

                {(mode === 'login' || mode === 'register') && (
                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label htmlFor="auth-password" className="text-xs font-semibold">
                        Password
                      </label>
                      {mode === 'login' ? (
                        <Link
                          href="/forgot-password"
                          className="text-xs font-semibold text-primary hover:underline"
                        >
                          Forgot password?
                        </Link>
                      ) : null}
                    </div>
                    <Input
                      id="auth-password"
                      name="password"
                      type="password"
                      defaultValue={mode === 'login' ? 'learnsphere123' : ''}
                      minLength={8}
                      placeholder="At least 8 characters"
                      required
                    />
                  </div>
                )}

                {mode === 'reset-password' ? (
                  <>
                    <div>
                      <label htmlFor="new-password" className="mb-1.5 block text-xs font-semibold">
                        New Password
                      </label>
                      <Input
                        id="new-password"
                        name="newPassword"
                        type="password"
                        minLength={8}
                        placeholder="At least 8 characters"
                        required
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="confirm-password"
                        className="mb-1.5 block text-xs font-semibold"
                      >
                        Confirm New Password
                      </label>
                      <Input
                        id="confirm-password"
                        name="confirmPassword"
                        type="password"
                        minLength={8}
                        placeholder="Repeat new password"
                        required
                      />
                    </div>
                  </>
                ) : null}

                {error ? (
                  <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                    {error}
                  </p>
                ) : null}

                {statusMessage ? (
                  <div
                    className="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-900"
                    role="status"
                  >
                    <div className="flex items-center gap-2 font-semibold">
                      <CheckCircle2 className="size-4" />
                      <span>{statusMessage}</span>
                    </div>
                    {resetPreviewToken ? (
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <span>
                          Demo reset code:{' '}
                          <code className="rounded bg-white px-1.5 py-0.5 font-mono font-bold">
                            {resetPreviewToken}
                          </code>
                        </span>
                        <Link
                          href="/reset-password"
                          className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
                        >
                          <KeyRound className="size-3.5" /> Proceed to Reset Password
                        </Link>
                      </div>
                    ) : null}
                  </div>
                ) : null}

                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60"
                >
                  {busy ? 'Please wait…' : copy.cta}
                  <ArrowRight className="size-4" />
                </button>
              </form>

              <div className="mt-6 border-t border-border pt-4 text-center text-xs text-muted-foreground">
                {mode === 'login' ? (
                  <>
                    New to LearnSphere?{' '}
                    <Link href="/register" className="font-semibold text-primary hover:underline">
                      Create an account
                    </Link>
                  </>
                ) : mode === 'register' ? (
                  <>
                    Already have an account?{' '}
                    <Link href="/login" className="font-semibold text-primary hover:underline">
                      Sign in
                    </Link>
                  </>
                ) : (
                  <Link href="/login" className="font-semibold text-primary hover:underline">
                    Return to Sign In
                  </Link>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </section>
  )
}
