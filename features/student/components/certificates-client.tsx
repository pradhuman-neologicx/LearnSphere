'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowDownToLine, Award, CheckCircle2, GraduationCap } from 'lucide-react'
import { EmptyState } from '@/components/shared/empty-state'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { downloadCertificatePdf } from '@/features/student/utils/pdf-certificate'
import { studentService } from '@/lib/api/services'
import type { Certificate } from '@/lib/api/types'

export function CertificatesClient({
  initialCertificates,
}: {
  initialCertificates: Certificate[]
}) {
  const [certificates, setCertificates] = useState(initialCertificates)
  const [downloadedId, setDownloadedId] = useState('')

  useEffect(() => {
    studentService
      .getCertificates()
      .then((res) => setCertificates(res.data))
      .catch(() => {})
  }, [])

  function handleDownload(cert: Certificate) {
    downloadCertificatePdf(cert)
    setDownloadedId(cert.id)
    window.setTimeout(() => setDownloadedId(''), 2600)
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-primary">Achievements</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Certificates
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Download verified PDF certificates for courses you have completed.
        </p>
      </div>

      {certificates.length > 0 ? (
        <div className="grid gap-6 lg:grid-cols-2">
          {certificates.map((cert) => (
            <Card key={cert.id} className="overflow-hidden border-primary/25">
              {/* Visual Certificate Frame */}
              <div className="border-b border-on-abyss-border bg-gradient-to-br from-abyss-royal via-abyss-deep to-abyss p-6 text-on-abyss">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-accent">
                    <Award className="size-4" /> LearnSphere Verified Credential
                  </span>
                  <span className="rounded-full bg-on-abyss/15 px-2.5 py-0.5 font-mono text-[11px] text-on-abyss">
                    {cert.certificateNumber}
                  </span>
                </div>
                <p className="mt-5 text-xs text-on-abyss-muted">Awarded to</p>
                <h2 className="text-2xl font-bold tracking-tight">{cert.studentName}</h2>
                <p className="mt-3 text-xs text-on-abyss-muted">For completing</p>
                <p className="text-lg font-semibold text-on-abyss">{cert.courseTitle}</p>
              </div>

              <div className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                <div className="space-y-1 text-xs text-muted-foreground">
                  <p>
                    Instructor: <strong className="text-foreground">{cert.instructor}</strong>
                  </p>
                  <p>
                    Issued on: <strong className="text-foreground">{cert.issuedDate}</strong> ·{' '}
                    <Badge variant="success">{cert.gradeLabel}</Badge>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleDownload(cert)}
                  className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
                >
                  {downloadedId === cert.id ? (
                    <>
                      <CheckCircle2 className="size-4" /> PDF Downloaded
                    </>
                  ) : (
                    <>
                      <ArrowDownToLine className="size-4" /> Download PDF
                    </>
                  )}
                </button>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<GraduationCap className="size-6" />}
          title="No certificates earned yet"
          description="Complete 100% of lessons in any enrolled course to unlock your downloadable PDF certificate."
          action={
            <Link
              href="/student/courses"
              className="inline-flex h-10 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground"
            >
              Go to My Courses
            </Link>
          }
        />
      )}
    </div>
  )
}
