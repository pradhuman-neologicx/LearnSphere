'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRight, CheckCircle2, KeyRound } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { AuthContextPanel } from '@/features/website/components/auth-context-panel'
import { AuthFields } from '@/features/website/components/auth-fields'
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
          <AuthContextPanel busy={busy} onQuickDemoLogin={quickDemoLogin} />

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

                <AuthFields mode={mode} effectiveRole={effectiveRole} />

                {error ? (
                  <p className="rounded-xl bg-destructive-soft px-3.5 py-2.5 text-xs font-medium text-destructive-text">
                    {error}
                  </p>
                ) : null}

                {statusMessage ? (
                  <div
                    className="space-y-2 rounded-xl border border-success-border bg-success-soft p-3.5 text-xs text-success-text"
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
                          <code className="rounded bg-card px-1.5 py-0.5 font-mono font-bold text-foreground">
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
