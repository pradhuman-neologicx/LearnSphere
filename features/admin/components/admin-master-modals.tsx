'use client'

import { Pencil, X } from 'lucide-react'
import { StatusBadge } from '@/components/shared/status-badge'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { ModalDialog } from '@/components/ui/modal-dialog'
import type { MasterRecord } from '@/lib/api/types'
import { cn } from '@/lib/utils'

export function AdminMasterModals({
  viewingItem,
  formOpen,
  editingItem,
  singularLabel,
  subtitleLabel,
  subtitlePlaceholder,
  name,
  subtitle,
  formError,
  saving,
  onCloseView,
  onCloseForm,
  onToggleStatus,
  onOpenEdit,
  onNameChange,
  onSubtitleChange,
  onSubmit,
}: {
  viewingItem: MasterRecord | null
  formOpen: boolean
  editingItem: MasterRecord | null
  singularLabel: string
  subtitleLabel: string
  subtitlePlaceholder: string
  name: string
  subtitle: string
  formError: string
  saving: boolean
  onCloseView: () => void
  onCloseForm: () => void
  onToggleStatus: (item: MasterRecord) => void
  onOpenEdit: (item: MasterRecord) => void
  onNameChange: (val: string) => void
  onSubtitleChange: (val: string) => void
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void
}) {
  return (
    <>
      <ModalDialog
        open={Boolean(viewingItem)}
        onClose={onCloseView}
        ariaLabelledBy="view-master-title"
        className="max-w-md"
      >
        {viewingItem ? (
          <Card className="w-full overflow-hidden shadow-xl">
            <div className="flex items-start justify-between border-b border-border bg-muted/40 p-6">
              <div>
                <div className="flex items-center gap-2">
                  <h2 id="view-master-title" className="text-lg font-bold text-foreground">
                    {viewingItem.name}
                  </h2>
                  <StatusBadge status={viewingItem.status} />
                </div>
                <p className="mt-1 text-xs capitalize text-muted-foreground">
                  {viewingItem.kind} option · Created {viewingItem.createdAt}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close details modal"
                onClick={onCloseView}
                className="grid size-8 place-items-center rounded-lg border border-border bg-card text-muted-foreground"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="space-y-4 p-6">
              <div className="rounded-xl border border-border bg-background/60 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {subtitleLabel}
                </p>
                <p className="mt-1 text-sm font-medium text-foreground">
                  {viewingItem.subtitle || 'Not specified'}
                </p>
              </div>
              {viewingItem.bio ? (
                <div className="rounded-xl bg-muted/50 p-4">
                  <p className="text-xs font-semibold text-foreground">Instructor Bio</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {viewingItem.bio}
                  </p>
                </div>
              ) : null}
              <div className="flex items-center justify-between border-t border-border pt-4">
                <button
                  type="button"
                  onClick={() => onToggleStatus(viewingItem)}
                  className={cn(
                    'inline-flex h-9 items-center rounded-full border px-4 text-xs font-semibold',
                    viewingItem.status === 'Active'
                      ? 'border-destructive-border bg-destructive-soft text-destructive-text'
                      : 'border-success-border bg-success-soft text-success-text',
                  )}
                >
                  {viewingItem.status === 'Active' ? 'Set Inactive' : 'Set Active'}
                </button>
                <button
                  type="button"
                  onClick={() => onOpenEdit(viewingItem)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground"
                >
                  <Pencil className="size-3.5" /> Edit {singularLabel}
                </button>
              </div>
            </div>
          </Card>
        ) : null}
      </ModalDialog>

      <ModalDialog
        open={formOpen}
        onClose={onCloseForm}
        ariaLabelledBy="form-master-title"
        className="max-w-lg"
      >
        <Card className="w-full overflow-hidden shadow-xl">
          <div className="flex items-center justify-between border-b border-border bg-muted/40 px-6 py-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-primary">
                {editingItem ? 'Update Configuration' : 'Add Configuration'}
              </p>
              <h2 id="form-master-title" className="text-lg font-bold text-foreground">
                {editingItem ? `Edit ${singularLabel}` : `Add ${singularLabel}`}
              </h2>
            </div>
            <button
              type="button"
              aria-label="Close form modal"
              onClick={onCloseForm}
              className="grid size-8 place-items-center rounded-lg border border-border bg-card text-muted-foreground"
            >
              <X className="size-4" />
            </button>
          </div>

          <form onSubmit={onSubmit} className="space-y-4 p-6">
            <div>
              <label htmlFor="m-name" className="mb-1.5 block text-xs font-semibold">
                {singularLabel} Name *
              </label>
              <Input
                id="m-name"
                value={name}
                onChange={(e) => onNameChange(e.target.value)}
                placeholder={`Enter ${singularLabel.toLowerCase()} name`}
                required
              />
            </div>

            <div>
              <label htmlFor="m-sub" className="mb-1.5 block text-xs font-semibold">
                {subtitleLabel}
              </label>
              <Input
                id="m-sub"
                value={subtitle}
                onChange={(e) => onSubtitleChange(e.target.value)}
                placeholder={subtitlePlaceholder}
              />
            </div>

            {formError ? (
              <p className="rounded-xl bg-destructive-soft px-3.5 py-2.5 text-xs font-medium text-destructive-text">
                {formError}
              </p>
            ) : null}

            <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
              <button
                type="button"
                onClick={onCloseForm}
                className="inline-flex h-10 items-center rounded-full border border-border bg-card px-5 text-xs font-semibold text-foreground"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex h-10 items-center rounded-full bg-primary px-6 text-xs font-semibold text-primary-foreground disabled:opacity-60"
              >
                {saving
                  ? 'Saving…'
                  : editingItem
                    ? 'Save Changes'
                    : `Create ${singularLabel}`}
              </button>
            </div>
          </form>
        </Card>
      </ModalDialog>
    </>
  )
}
