import Link from 'next/link'
import { ArrowLeft, BookOpen, Compass, Home, LifeBuoy } from 'lucide-react'
import { BrandLogo } from '@/components/shared/brand-logo'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="border-b border-border bg-card">
        <div className="container mx-auto flex h-20 items-center justify-between px-4 sm:px-6 lg:px-8">
          <BrandLogo href="/" size="md" />
          <Link
            href="/"
            className="inline-flex h-10 items-center gap-2 rounded-full border border-border bg-card px-4 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
          >
            <ArrowLeft className="size-3.5" /> Back to Home
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center py-12 sm:py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <Card className="mx-auto max-w-2xl overflow-hidden border-border p-7 text-center shadow-sm sm:p-12">
            <div className="mx-auto grid size-16 place-items-center rounded-2xl bg-muted text-primary">
              <Compass className="size-8" />
            </div>

            <Badge className="mt-5 px-3 py-1 text-xs">Error 404 · Page Not Found</Badge>

            <h1 className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-5xl">
              Looks like this lesson path doesn&apos;t exist.
            </h1>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
              The URL you entered may have been moved, mistyped, or removed. Jump back to the
              homepage or explore active courses on LearnSphere.
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90"
              >
                <Home className="size-4" /> Go to Homepage
              </Link>
              <Link
                href="/courses"
                className="inline-flex h-11 items-center gap-2 rounded-full border border-border bg-card px-6 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
              >
                <BookOpen className="size-4 text-primary" /> Browse Courses
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-5 border-t border-border pt-6 text-xs font-semibold text-muted-foreground">
              <Link href="/student/dashboard" className="hover:text-primary">
                Student Dashboard
              </Link>
              <Link href="/login" className="hover:text-primary">
                Sign In
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-1 hover:text-primary"
              >
                <LifeBuoy className="size-3.5 text-primary" /> Contact Support
              </Link>
            </div>
          </Card>
        </div>
      </main>
    </div>
  )
}
