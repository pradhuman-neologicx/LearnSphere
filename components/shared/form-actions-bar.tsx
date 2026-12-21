import Link from 'next/link'

export function FormActionsBar({
  cancelHref,
  saving,
  submitLabel,
  savingLabel = 'Saving…',
  bordered = true,
}: {
  cancelHref: string
  saving: boolean
  submitLabel: string
  savingLabel?: string
  bordered?: boolean
}) {
  return (
    <div
      className={
        bordered
          ? 'flex flex-wrap items-center justify-end gap-3 border-t border-border pt-4'
          : 'flex flex-wrap items-center justify-end gap-3'
      }
    >
      <Link
        href={cancelHref}
        className="inline-flex h-10 items-center rounded-full border border-border bg-card px-6 text-xs font-semibold text-foreground hover:bg-muted"
      >
        Cancel
      </Link>
      <button
        type="submit"
        disabled={saving}
        className="inline-flex h-10 items-center rounded-full bg-primary px-7 text-xs font-semibold text-primary-foreground shadow-xs hover:bg-primary/90 disabled:opacity-60"
      >
        {saving ? savingLabel : submitLabel}
      </button>
    </div>
  )
}
