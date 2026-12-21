'use client'

import Image from 'next/image'
import { ArrowRight, ShieldCheck } from 'lucide-react'
import type { UserRole } from '@/lib/api/types'

export function AuthContextPanel({
  busy,
  onQuickDemoLogin,
}: {
  busy: boolean
  onQuickDemoLogin: (role: UserRole) => void
}) {
  return (
    <div className="relative flex min-h-120 flex-col justify-between overflow-hidden rounded-3xl border border-on-abyss-border bg-abyss p-7 text-on-abyss shadow-sm sm:p-10 lg:col-span-5">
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
            'linear-gradient(180deg, color-mix(in srgb, var(--abyss) 94%, transparent) 0%, color-mix(in srgb, var(--abyss) 80%, transparent) 36%, color-mix(in srgb, var(--abyss) 30%, transparent) 60%, color-mix(in srgb, var(--abyss) 82%, transparent) 82%, color-mix(in srgb, var(--abyss) 96%, transparent) 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, color-mix(in srgb, var(--abyss) 50%, transparent) 0%, color-mix(in srgb, var(--abyss) 15%, transparent) 55%, transparent 100%)',
        }}
      />

      <div className="relative z-10">
        <span className="inline-flex items-center gap-2 rounded-full border border-on-abyss-border bg-abyss/80 px-3 py-1 text-xs font-semibold text-accent backdrop-blur-xs">
          <ShieldCheck className="size-3.5" /> Unified LMS Access
        </span>
        <h1
          className="mt-6 text-3xl font-bold tracking-tight text-on-abyss sm:text-4xl"
          style={{ textShadow: '0 2px 14px color-mix(in srgb, var(--abyss) 55%, transparent)' }}
        >
          One platform for learners, instructors &amp; institutions.
        </h1>
        <p
          className="mt-3 text-sm leading-relaxed text-on-abyss/90"
          style={{ textShadow: '0 1px 10px color-mix(in srgb, var(--abyss) 65%, transparent)' }}
        >
          Access your structured courses, live sessions, assessments, and certificates.
          Switch portals seamlessly in demo mode.
        </p>
      </div>

      <div className="relative z-10 mt-8 space-y-3 border-t border-on-abyss-border pt-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-on-abyss-muted">
          Instant Demo Portal Launch
        </p>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
          {(['student', 'instructor'] as UserRole[]).map((demoRole) => (
            <button
              key={demoRole}
              type="button"
              disabled={busy}
              onClick={() => onQuickDemoLogin(demoRole)}
              className="flex items-center justify-between rounded-xl border border-on-abyss-border bg-abyss/80 px-4 py-3 text-left text-xs font-semibold text-on-abyss shadow-xs backdrop-blur-md transition-colors hover:border-accent hover:bg-abyss-deep/95"
            >
              <span className="capitalize">Enter as {demoRole}</span>
              <ArrowRight className="size-3.5 text-accent" />
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
