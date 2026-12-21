'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import {
  ArrowDownToLine,
  Award,
  CheckCircle2,
  Eye,
  Pencil,
  Plus,
  Search,
} from 'lucide-react'
import { EmptyState } from '@/components/shared/empty-state'
import { StatCard } from '@/components/shared/stat-card'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { downloadCertificatePdf } from '@/features/student/utils/pdf-certificate'
import type { Certificate, Course } from '@/lib/api/types'

export function AdminCertificatesClient({
  initialCertificates,
  courses,
}: {
  initialCertificates: Certificate[]
  courses: Course[]
}) {
  const [query, setQuery] = useState('')
  const [courseFilter, setCourseFilter] = useState('all')
  const [downloadedId, setDownloadedId] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return initialCertificates.filter((cert) => {
      const matchesQ =
        !q ||
        `${cert.studentName} ${cert.courseTitle} ${cert.certificateNumber} ${cert.instructor}`
          .toLowerCase()
          .includes(q)
      const matchesCourse = courseFilter === 'all' || cert.courseId === courseFilter
      return matchesQ && matchesCourse
    })
  }, [initialCertificates, query, courseFilter])

  function handleDownload(cert: Certificate) {
    downloadCertificatePdf(cert)
    setDownloadedId(cert.id)
    window.setTimeout(() => setDownloadedId(''), 2500)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-primary">
            Credentials &amp; Verification
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Certificates
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            View, issue, edit, and download verified PDF completion certificates.
          </p>
        </div>

        <Link
          href="/admin/certificates/new"
          className="inline-flex h-10 shrink-0 items-center gap-2 self-start rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground shadow-xs hover:bg-primary/90"
        >
          <Plus className="size-4" /> Issue Certificate
        </Link>
      </div>

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Issued Certificates"
          value={initialCertificates.length}
          hint="Verified credentials"
          icon={<Award className="size-4" />}
        />
        <StatCard
          label="Courses Covered"
          value={new Set(initialCertificates.map((c) => c.courseId)).size}
          hint="Unique programs"
          icon={<CheckCircle2 className="size-4" />}
        />
        <StatCard
          label="Unique Recipients"
          value={new Set(initialCertificates.map((c) => c.studentName)).size}
          hint="Awarded learners"
          icon={<Award className="size-4" />}
        />
      </div>

      {/* Filter Bar */}
      <Card className="p-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-7">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search student, course, instructor, or certificate ID…"
              className="pl-10"
            />
          </div>
          <div className="md:col-span-5">
            <Select
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
              className="w-full"
            >
              <option value="all">All Courses</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </Select>
          </div>
        </div>
      </Card>

      {/* Certificates Grid */}
      {filtered.length > 0 ? (
        <div className="grid gap-5 lg:grid-cols-2">
          {filtered.map((cert) => (
            <Card key={cert.id} className="overflow-hidden border-primary/20">
              <div className="border-b border-on-abyss-border bg-gradient-to-br from-abyss-royal via-abyss-deep to-abyss p-5 text-on-abyss">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-accent">
                    <Award className="size-3.5" /> LearnSphere Verified
                  </span>
                  <span className="rounded-full bg-on-abyss/15 px-2.5 py-0.5 font-mono text-[11px] text-on-abyss">
                    {cert.certificateNumber}
                  </span>
                </div>
                <p className="mt-4 text-xs text-on-abyss-muted">Awarded to</p>
                <Link
                  href={`/admin/certificates/${cert.id}`}
                  className="text-xl font-bold hover:underline"
                >
                  {cert.studentName}
                </Link>
                <p className="mt-1 text-sm text-on-abyss/85">{cert.courseTitle}</p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="space-y-1 text-xs text-muted-foreground">
                  <p>
                    Instructor: <strong className="text-foreground">{cert.instructor}</strong>
                  </p>
                  <p className="flex flex-wrap items-center gap-1.5">
                    Issued {cert.issuedDate} <Badge variant="success">{cert.gradeLabel}</Badge>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleDownload(cert)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
                  >
                    {downloadedId === cert.id ? (
                      <>
                        <CheckCircle2 className="size-3.5" /> Done
                      </>
                    ) : (
                      <>
                        <ArrowDownToLine className="size-3.5" /> PDF
                      </>
                    )}
                  </button>
                  <Link
                    href={`/admin/certificates/${cert.id}`}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs font-semibold text-foreground hover:bg-muted"
                  >
                    <Eye className="size-3.5 text-primary" /> View
                  </Link>
                  <Link
                    href={`/admin/certificates/${cert.id}/edit`}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs font-semibold text-foreground hover:bg-muted"
                  >
                    <Pencil className="size-3.5 text-muted-foreground" /> Edit
                  </Link>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Award className="size-6" />}
          title="No certificates found"
          description="Try clearing filters or issue a new verified certificate."
        />
      )}
    </div>
  )
}
