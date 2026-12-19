import { getAssignmentFile } from '@/lib/mock/store'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ fileId: string }> },
) {
  const { fileId } = await params
  const decodedId = decodeURIComponent(fileId)
  const file = getAssignmentFile(decodedId)

  if (!file) {
    return Response.json({ error: 'Submitted file not found.' }, { status: 404 })
  }

  const url = new URL(request.url)
  const forceDownload = url.searchParams.get('download') === '1'
  const safeName = file.fileName.replace(/[\r\n"]/g, '_')
  const disposition = forceDownload ? 'attachment' : 'inline'

  return new Response(new Uint8Array(file.data), {
    status: 200,
    headers: {
      'Content-Type': file.mimeType || 'application/octet-stream',
      'Content-Disposition': `${disposition}; filename="${safeName}"`,
      'Content-Length': String(file.sizeBytes),
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-store',
    },
  })
}
