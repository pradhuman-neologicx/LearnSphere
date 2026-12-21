'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Lock,
  ShieldCheck,
} from 'lucide-react'
import { BrandLogo } from '@/components/shared/brand-logo'
import { Input } from '@/components/ui/input'
import { authService } from '@/lib/api/services'
import { cn } from '@/lib/utils'

const DEMO_ACCOUNTS = [
  {
    id: 'super',
    label: 'Super Admin',
    hint: 'Full platform access (all institutions, configuration & settings)',
    email: 'admin@learnsphere.edu',
    pass: 'learnsphere-admin',
    badge: 'Super Admin',
  },
  {
    id: 'horizon',
    label: 'Horizon Admin',
    hint: 'Admin · Horizon Design & Tech Institute only',
    email: 'horizon.admin@learnsphere.edu',
    pass: 'learnsphere-admin',
    badge: 'Admin',
  },
  {
    id: 'riverdale',
    label: 'Riverdale Admin',
    hint: 'Admin · Riverdale Polytechnic College only',
    email: 'riverdale.admin@learnsphere.edu',
    pass: 'learnsphere-admin',
    badge: 'Admin',
  },
] as const

export function AdminLoginForm() {
  const router = useRouter()
  const [selectedDemo, setSelectedDemo] = useState<string>('super')
  const [email, setEmail] = useState<string>(DEMO_ACCOUNTS[0].email)
  const [password, setPassword] = useState<string>(DEMO_ACCOUNTS[0].pass)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  function pickDemo(account: (typeof DEMO_ACCOUNTS)[number]) {
    setSelectedDemo(account.id)
    setEmail(account.email)
    setPassword(account.pass)
    setError('')
    setSuccess('')
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setSuccess('')

    try {
      const res = await authService.login({
        email,
        password,
        role: email.trim().toLowerCase() === 'admin@learnsphere.edu' ? 'super_admin' : 'admin',
      })
      const user = res.data.user
      const roleLabel =
        user.role === 'super_admin'
          ? 'Super Admin'
          : `Admin${user.institutionName ? ` · ${user.institutionName}` : ''}`
      setSuccess(`Authenticated as ${roleLabel}. Opening Console…`)
      window.setTimeout(() => {
        router.push('/admin')
        router.refresh()
      }, 450)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid administrator credentials.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col justify-between bg-background">
      <header className="border-b border-border bg-card">
        <div className="container mx-auto flex h-20 items-center justify-between px-4 sm:px-6 lg:px-8">
          <BrandLogo href="/" size="md" />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-xs font-semibold text-foreground hover:bg-muted"
          >
            <ArrowLeft className="size-3.5" /> Back to Website
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center py-10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border border-border bg-card shadow-sm lg:grid-cols-12">
            {/* Left Security Panel */}
            <div className="flex flex-col justify-between bg-gradient-to-br from-abyss-royal via-abyss-deep to-abyss p-7 text-on-abyss sm:p-9 lg:col-span-5">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-on-abyss/15 px-3 py-1 text-xs font-semibold text-accent">
                  <ShieldCheck className="size-3.5" /> Role-Based Admin Console
                </span>
                <h1 className="mt-5 text-2xl font-bold tracking-tight sm:text-3xl">
                  LearnSphere Admin Portal
                </h1>
                <p className="mt-2.5 text-sm leading-relaxed text-on-abyss-muted">
                  Sign in as a <strong className="text-on-abyss">Super Admin</strong> for full
                  platform governance, or as an <strong className="text-on-abyss">Admin</strong> to
                  manage a single assigned institution.
                </p>
              </div>

              <div className="mt-8 space-y-2.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-on-abyss-muted">
                  Quick Fill Demo Accounts
                </p>
                {DEMO_ACCOUNTS.map((acc) => {
                  const active = selectedDemo === acc.id
                  return (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => pickDemo(acc)}
                      className={cn(
                        'w-full rounded-2xl border p-3.5 text-left transition-colors',
                        active
                          ? 'border-accent bg-on-abyss/15 text-on-abyss'
                          : 'border-on-abyss-border bg-abyss/40 text-on-abyss/90 hover:bg-on-abyss/10',
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold">
                          {acc.id === 'super' ? (
                            <ShieldCheck className="size-3.5 text-accent" />
                          ) : (
                            <Building2 className="size-3.5 text-sky-300" />
                          )}
                          {acc.label}
                        </span>
                        <span
                          className={cn(
                            'rounded-full px-2 py-0.5 text-[10px] font-semibold',
                            acc.id === 'super'
                              ? 'bg-accent/20 text-accent'
                              : 'bg-sky-400/20 text-sky-200',
                          )}
                        >
                          {acc.badge}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-on-abyss-muted">{acc.hint}</p>
                      <p className="mt-1.5 font-mono text-[11px] text-accent">{acc.email}</p>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Right Login Form */}
            <div className="p-7 sm:p-9 lg:col-span-7">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
                <Lock className="size-3.5" /> Administrator Sign In
              </div>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground">
                Sign in to Admin Console
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Enter your Super Admin or Institution Admin credentials to continue.
              </p>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label htmlFor="admin-email" className="mb-1.5 block text-xs font-semibold">
                    Admin Email
                  </label>
                  <Input
                    id="admin-email"
                    name="email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      setSelectedDemo('')
                    }}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="admin-password" className="mb-1.5 block text-xs font-semibold">
                    Password
                  </label>
                  <Input
                    id="admin-password"
                    name="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={8}
                    required
                  />
                </div>

                {error ? (
                  <p className="rounded-xl bg-destructive-soft px-3.5 py-2.5 text-xs font-medium text-destructive-text">
                    {error}
                  </p>
                ) : null}

                {success ? (
                  <p
                    className="flex items-center gap-2 rounded-xl border border-success-border bg-success-soft px-3.5 py-2.5 text-xs font-semibold text-success-text"
                    role="status"
                  >
                    <CheckCircle2 className="size-4 shrink-0" /> {success}
                  </p>
                ) : null}

                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60"
                >
                  {busy ? 'Verifying…' : 'Sign In to Console'}
                  <ArrowRight className="size-4" />
                </button>
              </form>

              <p className="mt-5 rounded-xl bg-muted/60 px-3.5 py-2.5 text-[11px] text-muted-foreground">
                Demo password for all seeded and newly created Institution Admin accounts:{' '}
                <code className="font-mono font-semibold text-foreground">learnsphere-admin</code>
              </p>

              <div className="mt-5 border-t border-border pt-4 text-center text-xs text-muted-foreground">
                Looking for Student or Instructor sign-in?{' '}
                <Link href="/login" className="font-semibold text-primary hover:underline">
                  Go to Website Login
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
