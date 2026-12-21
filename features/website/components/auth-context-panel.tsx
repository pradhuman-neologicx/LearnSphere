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
              onClick={() => onQuickDemoLogin(demoRole)}
              className="flex items-center justify-between rounded-xl border border-white/25 bg-[#071d49]/80 px-4 py-3 text-left text-xs font-semibold text-white shadow-xs backdrop-blur-md transition-colors hover:border-white/40 hover:bg-[#071d49]/95"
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
