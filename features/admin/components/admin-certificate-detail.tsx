'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowDownToLine,
  ArrowLeft,
  Award,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  GraduationCap,
  Hash,
  Pencil,
  Trash2,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { downloadCertificatePdf } from '@/features/student/utils/pdf-certificate'
import { adminService } from '@/lib/api/services'
import type { Certificate } from '@/lib/api/types'

export function AdminCertificateDetail({ certificate }: { certificate: Certificate }) {
  const router = useRouter()
  const [downloaded, setDownloaded] = useState(false)
  const [deleting, setDeleting] = useState(false)

  function handleDownload() {
    downloadCertificatePdf(certificate)
    setDownloaded(true)
    window.setTimeout(() => setDownloaded(false), 2600)
  }

  async function handleRevoke() {
    setDeleting(true)
    try {
      await adminService.deleteCertificate(certificate.id)
      router.push('/admin/certificates')
      router.refresh()
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <Link
          href="/admin/certificates"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary"
        >
          <ArrowLeft className="size-3.5" /> Back to Certificates
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-4 text-xs font-semibold text-foreground hover:bg-muted"
          >
            {downloaded ? (
              <>
                <CheckCircle2 className="size-3.5 text-emerald-600" /> PDF Downloaded
              </>
            ) : (
              <>
                <ArrowDownToLine className="size-3.5 text-primary" /> Download PDF
              </>
            )}
          </button>
          <Link
            href={`/admin/certificates/${certificate.id}/edit`}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
          >
            <Pencil className="size-3.5" /> Edit Certificate
          </Link>
          <button
            type="button"
            disabled={deleting}
            onClick={() => void handleRevoke()}
            aria-label="Revoke certificate"
            className="grid size-9 place-items-center rounded-full border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 disabled:opacity-50"
          >
            <Trash2 className="size-4" />
          </button>
        </div>
      </div>

      {/* Full Verified Certificate Display */}
      <Card className="overflow-hidden border-primary/25">
        <div className="bg-gradient-to-br from-foreground to-slate-900 p-8 text-white sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accent">
              <Award className="size-4" /> LearnSphere Verified Credential
            </span>
            <span className="rounded-full bg-white/10 px-3 py-1 font-mono text-xs">
              {certificate.certificateNumber}
            </span>
          </div>
          <p className="mt-8 text-sm text-slate-300">Awarded to</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
            {certificate.studentName}
          </h1>
          <p className="mt-5 text-sm text-slate-300">
            For successfully completing the programme
          </p>
          <p className="mt-1 text-xl font-semibold sm:text-2xl">
            {certificate.courseTitle}
          </p>
          <div className="mt-6">
            <Badge variant="success">{certificate.gradeLabel}</Badge>
          </div>
        </div>

        <div className="grid gap-4 p-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-border bg-background/60 p-4">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              <Hash className="size-3.5 text-primary" /> Credential ID
            </p>
            <p className="mt-1 font-mono text-xs font-bold text-foreground">
              {certificate.certificateNumber}
            </p>
          </div>
          <Link
            href={`/admin/courses/${certificate.courseId}`}
            className="rounded-xl border border-border bg-background/60 p-4 transition-colors hover:bg-muted/40"
          >
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              <BookOpen className="size-3.5 text-primary" /> Course
            </p>
            <p className="mt-1 text-sm font-bold text-foreground">
              {certificate.courseTitle}
            </p>
          </Link>
          <div className="rounded-xl border border-border bg-background/60 p-4">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              <GraduationCap className="size-3.5 text-primary" /> Instructor
            </p>
            <p className="mt-1 text-sm font-bold text-foreground">
              {certificate.instructor}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-background/60 p-4">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              <CalendarDays className="size-3.5 text-primary" /> Issued Date
            </p>
            <p className="mt-1 text-sm font-bold text-foreground">
              {certificate.issuedDate}
            </p>
          </div>
        </div>
      </Card>
    </div>
  )
}
