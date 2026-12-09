'use client'

import { BookOpen, Building2, CheckCircle2, Globe, Server, Users } from 'lucide-react'
import { StatCard } from '@/components/shared/stat-card'
import { StatusBadge } from '@/components/shared/status-badge'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { API_ENDPOINTS } from '@/lib/api/config'
import type { AdminOverview } from '@/lib/api/types'

export function AdminOverviewClient({ data }: { data: AdminOverview }) {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-primary">Admin Console</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Platform Administration
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Monitor learners, instructors, course catalog status, and institutional deployments.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Users"
          value={data.metrics.totalUsers}
          hint="Students & instructors"
          icon={<Users className="size-4" />}
        />
        <StatCard
          label="Catalog Courses"
          value={data.metrics.totalCourses}
          hint="Published & draft"
          icon={<BookOpen className="size-4" />}
        />
        <StatCard
          label="Active Enrolments"
          value={data.metrics.activeEnrollments}
          hint="Live learner seats"
          icon={<CheckCircle2 className="size-4" />}
        />
        <StatCard
          label="Institutions"
          value={data.metrics.partnerInstitutions}
          hint="Partner organizations"
          icon={<Building2 className="size-4" />}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="p-6 lg:col-span-7">
          <h2 className="text-base font-bold text-foreground">Partner Institutions</h2>
          <div className="mt-4 space-y-3">
            {data.institutions.map((org) => (
              <div
                key={org.id}
                className="flex flex-col justify-between gap-2 rounded-xl border border-border p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-sm font-bold text-foreground">{org.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {org.domain} · {org.activeStudents} students · {org.activeCourses} courses
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{org.plan}</Badge>
                  <StatusBadge status={org.status} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6 lg:col-span-5">
          <div className="flex items-center gap-2">
            <Server className="size-4 text-primary" />
            <h2 className="text-base font-bold text-foreground">API Environment Status</h2>
          </div>
          <div className="mt-4 space-y-3 rounded-2xl bg-muted/50 p-4 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Data Mode</span>
              <Badge variant="default" className="uppercase">
                {data.apiMode}
              </Badge>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground">Base URL</span>
              <code className="rounded bg-card px-2 py-0.5 font-mono text-foreground">
                {data.apiBaseUrl}
              </code>
            </div>
            <p className="pt-2 leading-relaxed text-muted-foreground">
              All 4 portals consume centralized services in{' '}
              <code className="font-mono text-foreground">lib/api/services/*</code>. Set{' '}
              <code className="font-mono text-foreground">NEXT_PUBLIC_API_BASE_URL</code> to
              switch to your live backend anytime.
            </p>
          </div>
        </Card>
      </div>
    </div>
  )
}

export function AdminSettingsClient({ data }: { data: AdminOverview }) {
  const endpointEntries = [
    ['Auth Login', API_ENDPOINTS.auth.login],
    ['Website Courses', API_ENDPOINTS.website.courses],
    ['Student Dashboard', API_ENDPOINTS.student.dashboard],
    ['Lesson Progress', API_ENDPOINTS.student.lessonProgress],
    ['Quiz Submission', API_ENDPOINTS.student.submitAssessment],
    ['Instructor Overview', API_ENDPOINTS.instructor.overview],
    ['Admin Overview', API_ENDPOINTS.admin.overview],
  ]

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-primary">Configuration</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Platform Settings &amp; API Endpoints
        </h1>
      </div>

      <Card className="p-6">
        <div className="flex items-center gap-2.5">
          <Globe className="size-5 text-primary" />
          <h2 className="text-base font-bold text-foreground">
            Backend Endpoint Registry (lib/api/config.ts)
          </h2>
        </div>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Active Base URL:{' '}
          <code className="rounded bg-muted px-2 py-0.5 font-mono text-foreground">
            {data.apiBaseUrl}
          </code>
          . Set <code className="font-mono text-foreground">NEXT_PUBLIC_API_BASE_URL</code> in{' '}
          <code className="font-mono text-foreground">.env.local</code> to switch from mock APIs
          to your production backend.
        </p>

        <div className="mt-5 divide-y divide-border rounded-xl border border-border">
          {endpointEntries.map(([label, path]) => (
            <div key={label} className="flex flex-wrap items-center justify-between gap-2 p-3.5 text-xs">
              <span className="font-semibold text-foreground">{label}</span>
              <code className="rounded bg-muted px-2.5 py-1 font-mono text-primary">
                {data.apiBaseUrl}
                {path}
              </code>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
