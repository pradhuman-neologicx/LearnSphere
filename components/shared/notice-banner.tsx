'use client'

import { AlertCircle, CheckCircle2, X } from 'lucide-react'

export type NoticeState = { type: 'success' | 'error'; text: string }

export function NoticeBanner({
  notice,
  onDismiss,
}: {
  notice: NoticeState | null
  onDismiss: () => void
}) {
  if (!notice) return null

  return (
    <div
      className={`flex items-center justify-between gap-3 rounded-2xl border p-4 text-xs font-semibold ${
        notice.type === 'success'
          ? 'border-success-border bg-success-soft text-success-text'
          : 'border-destructive-border bg-destructive-soft text-destructive-text'
      }`}
      role="status"
    >
      <span className="flex items-center gap-2">
        {notice.type === 'success' ? (
          <CheckCircle2 className="size-4 shrink-0" />
        ) : (
          <AlertCircle className="size-4 shrink-0" />
        )}
        {notice.text}
      </span>
      <button
        type="button"
        onClick={onDismiss}
        className="rounded-full p-1 opacity-70 hover:opacity-100"
        aria-label="Dismiss notice"
      >
        <X className="size-3.5" />
      </button>
    </div>
  )
}
