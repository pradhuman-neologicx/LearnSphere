import type { Certificate } from '@/lib/api/types'

function escapePdfText(input: string): string {
  return input.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)')
}

/**
 * Generates a valid single-page landscape PDF certificate in pure TypeScript
 * with zero external runtime dependencies.
 */
export function downloadCertificatePdf(cert: Certificate) {
  const pageWidth = 842
  const pageHeight = 595

  const lines = [
    // Navy outer border & blue inner frame
    '0.027 0.114 0.286 RG 3 w 28 28 786 539 re S',
    '0.031 0.486 0.878 RG 1.2 w 40 40 762 515 re S',
    // Top accent bar
    '0.031 0.486 0.878 rg 40 520 762 35 re f',
    '1 0.573 0 rg 40 515 762 5 re f',
    // Header text
    'BT /F1 13 Tf 1 1 1 rg 65 533 Td (LEARNSPHERE LEARNING MANAGEMENT SYSTEM) Tj ET',
    // Certificate Title
    'BT /F2 30 Tf 0.027 0.114 0.286 rg 65 445 Td (Certificate of Completion) Tj ET',
    'BT /F1 12 Tf 0.373 0.435 0.525 rg 65 415 Td (This verified credential is proudly presented to) Tj ET',
    // Student Name
    `BT /F2 28 Tf 0.031 0.486 0.878 rg 65 365 Td (${escapePdfText(cert.studentName)}) Tj ET`,
    '0.843 0.886 0.937 RG 1 w 65 348 m 540 348 l S',
    // Course Completion Text
    'BT /F1 13 Tf 0.22 0.27 0.35 rg 65 315 Td (for successfully completing all required modules and assessments in) Tj ET',
    `BT /F2 22 Tf 0.027 0.114 0.286 rg 65 275 Td (${escapePdfText(cert.courseTitle)}) Tj ET`,
    `BT /F1 12 Tf 0.373 0.435 0.525 rg 65 245 Td (Standing: ${escapePdfText(cert.gradeLabel)}) Tj ET`,
    // Footer Signature & Metadata
    '0.843 0.886 0.937 RG 1 w 65 135 m 270 135 l S',
    `BT /F2 12 Tf 0.027 0.114 0.286 rg 65 115 Td (${escapePdfText(cert.instructor)}) Tj ET`,
    'BT /F1 10 Tf 0.373 0.435 0.525 rg 65 98 Td (Lead Course Instructor) Tj ET',
    '0.843 0.886 0.937 RG 1 w 340 135 m 540 135 l S',
    `BT /F2 12 Tf 0.027 0.114 0.286 rg 340 115 Td (${escapePdfText(cert.issuedDate)}) Tj ET`,
    'BT /F1 10 Tf 0.373 0.435 0.525 rg 340 98 Td (Date of Issue) Tj ET',
    `BT /F1 10 Tf 0.373 0.435 0.525 rg 580 115 Td (Credential ID: ${escapePdfText(cert.certificateNumber)}) Tj ET`,
    'BT /F1 10 Tf 0.031 0.486 0.878 rg 580 98 Td (Verified by LearnSphere LMS) Tj ET',
  ]

  const streamContent = lines.join('\n')
  const objects = [
    '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
    '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj',
    `3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >> endobj`,
    '4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj',
    '5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >> endobj',
    `6 0 obj << /Length ${streamContent.length} >> stream\n${streamContent}\nendstream endobj`,
  ]

  let pdf = '%PDF-1.4\n'
  const offsets: number[] = [0]
  for (const obj of objects) {
    offsets.push(pdf.length)
    pdf += `${obj}\n`
  }

  const xrefStart = pdf.length
  pdf += `xref\n0 ${objects.length + 1}\n`
  pdf += '0000000000 65535 f \n'
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`

  const blob = new Blob([pdf], { type: 'application/pdf' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${cert.certificateNumber}.pdf`
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
