'use client'

import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'

export function ModalDialog({
  open,
  onClose,
  ariaLabel,
  ariaLabelledBy,
  className,
  children,
}: {
  open: boolean
  onClose: () => void
  ariaLabel?: string
  ariaLabelledBy?: string
  className?: string
  children: React.ReactNode
}) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (open) {
      if (!dialog.open) {
        dialog.showModal()
      }
    } else if (dialog.open) {
      dialog.close()
    }
  }, [open])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || !open) return

    function handleClick(event: MouseEvent) {
      if (event.target === dialog) {
        onClose()
      }
    }

    dialog.addEventListener('click', handleClick)
    return () => dialog.removeEventListener('click', handleClick)
  }, [open, onClose])

  if (!open) return null

  return (
    <dialog
      ref={dialogRef}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      className={cn(
        'm-auto max-h-[92vh] w-[calc(100%-2rem)] max-w-lg overflow-visible border-0 bg-transparent p-0 text-foreground outline-none backdrop:bg-foreground/45 backdrop:backdrop-blur-xs open:flex open:flex-col',
        className,
      )}
    >
      {children}
    </dialog>
  )
}
