'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ArrowRight, CheckCircle2, Lock, ShieldCheck } from 'lucide-react'
import { BrandLogo } from '@/components/shared/brand-logo'
import { Input } from '@/components/ui/input'
import { authService } from '@/lib/api/services'

export function AdminLoginForm() {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    setSuccess('')

    try {
      await authService.login({
        email: String(formData.get('email') ?? ''),
        password: String(formData.get('password') ?? ''),
        role: 'admin',
      })
      setSuccess('Authenticated as Platform Admin. Opening Admin Console…')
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
          <div className="mx-auto grid max-w-4xl overflow-hidden rounded-3xl border border-border bg-card shadow-sm lg:grid-cols-12">
            {/* Left Security Panel */}
            <div className="flex flex-col justify-between bg-foreground p-7 text-white sm:p-9 lg:col-span-5">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-accent">
                  <ShieldCheck className="size-3.5" /> Restricted Console
                </span>
                <h1 className="mt-5 text-2xl font-bold tracking-tight sm:text-3xl">
                  LearnSphere Admin Portal
                </h1>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                  Single-tenant platform governance for user directories, course publishing,
                  institutions, and API environment controls.
                </p>
              </div>

              <div className="mt-8 rounded-2xl border border-white/15 bg-white/5 p-4 text-xs text-slate-200">
                <p className="font-semibold text-white">Single Backend Admin Provisioning</p>
                <p className="mt-1 leading-relaxed text-slate-300">
                  Public registration is disabled for administrators. Sign in using your
                  backend-issued credentials:
                </p>
                <div className="mt-2.5 space-y-1 font-mono text-[11px] text-accent">
                  <p>Email: admin@learnsphere.edu</p>
                  <p>Pass: learnsphere-admin</p>
                </div>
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
                Enter your administrator email and password to continue.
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
                    defaultValue="admin@learnsphere.edu"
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
                    defaultValue="learnsphere-admin"
                    minLength={8}
                    required
                  />
                </div>

                {error ? (
                  <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                    {error}
                  </p>
                ) : null}

                {success ? (
                  <p
                    className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800"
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
                  {busy ? 'Verifying…' : 'Sign In to Admin'}
                  <ArrowRight className="size-4" />
                </button>
              </form>

              <div className="mt-6 border-t border-border pt-4 text-center text-xs text-muted-foreground">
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
