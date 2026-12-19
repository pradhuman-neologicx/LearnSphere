'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Play, Sparkles, X } from 'lucide-react'

export function StudentDemoButton({
  className,
}: {
  className?: string
}) {
  const [open, setOpen] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    if (!open) return

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)

    const video = videoRef.current
    if (video) {
      video.currentTime = 0
      video.play().catch(() => {})
    }

    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
      if (video) {
        video.pause()
      }
    }
  }, [open])

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={
          className ??
          'inline-flex h-12 cursor-pointer items-center gap-2 rounded-full border border-border bg-card px-6 text-sm font-semibold text-foreground transition-colors hover:bg-background'
        }
      >
        <Play className="size-4 text-primary" /> Open Student Demo
      </button>

      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="student-demo-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#071d49]/75 p-4 backdrop-blur-sm sm:p-6"
          onClick={() => setOpen(false)}
        >
          <div
            className="relative w-full max-w-4xl overflow-hidden rounded-3xl border border-border bg-card shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-4 sm:px-6">
              <div className="min-w-0">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                  <Sparkles className="size-3 text-accent" />
                  Product Walkthrough
                </div>
                <h2
                  id="student-demo-title"
                  className="mt-1 truncate text-base font-bold text-foreground sm:text-lg"
                >
                  LearnSphere Student Portal Demo
                </h2>
              </div>

              <button
                type="button"
                aria-label="Close demo video"
                onClick={() => setOpen(false)}
                className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Video Player */}
            <div className="bg-[#071d49] p-2 sm:p-3">
              <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-[#071d49]">
                <video
                  ref={videoRef}
                  src="/videos/student-demo.mp4"
                  poster="/videos/student-demo-poster.jpg"
                  controls
                  autoPlay
                  playsInline
                  preload="metadata"
                  className="h-full w-full object-contain"
                />
              </div>
            </div>

            {/* Footer */}
            <div className="flex flex-col items-start justify-between gap-3 border-t border-border bg-background/60 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
              <p className="text-xs text-muted-foreground sm:text-sm">
                Courses · Live Classes · Interactive Quizzes · Verified Certificates
              </p>
              <Link
                href="/student/dashboard"
                onClick={() => setOpen(false)}
                className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90 sm:text-sm"
              >
                Launch Student Portal <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </>
  )
}
