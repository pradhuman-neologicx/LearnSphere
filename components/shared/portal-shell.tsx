'use client'

import { useState, type ReactNode } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  Bell,
  ChevronRight,
  ExternalLink,
  Globe,
  LogOut,
  Menu,
  X,
} from 'lucide-react'
import { BrandLogo } from '@/components/shared/brand-logo'
import { Badge } from '@/components/ui/badge'
import { authService } from '@/lib/api/services'
import { cn } from '@/lib/utils'

export type PortalNavItem = {
  label: string
  href: string
  icon: ReactNode
  badgeCount?: number
}

export function PortalShell({
  portalLabel,
  portalHref,
  navItems,
  user,
  helpCard,
  notificationHref,
  unreadCount = 0,
  children,
}: {
  portalLabel: string
  portalHref: string
  navItems: PortalNavItem[]
  user: { name: string; subtitle: string; initials: string }
  helpCard?: { title: string; description: string; href: string; ctaLabel: string }
  notificationHref?: string
  unreadCount?: number
  children: ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  async function handleSignOut() {
    setSigningOut(true)
    try {
      await authService.logout()
    } finally {
      const target = pathname.startsWith('/admin')
        ? '/admin/login'
        : pathname.startsWith('/instructor')
          ? '/login?role=instructor'
          : '/login?role=student'
      router.push(target)
      router.refresh()
    }
  }

  const currentNav =
    navItems.find((item) =>
      item.href === portalHref
        ? pathname === item.href
        : pathname === item.href || pathname.startsWith(`${item.href}/`),
    ) ?? navItems[0]

  const renderLinks = (onSelect?: () => void) => (
    <nav className="flex flex-col gap-1" aria-label={`${portalLabel} navigation`}>
      {navItems.map((item) => {
        const isActive =
          item.href === portalHref
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`)

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onSelect}
            aria-current={isActive ? 'page' : undefined}
            className={cn(
              'flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
              isActive
                ? 'bg-muted font-semibold text-primary'
                : 'text-muted-foreground hover:bg-muted/70 hover:text-foreground',
            )}
          >
            <span className="flex items-center gap-3">
              <span className="shrink-0 [&>svg]:size-4">{item.icon}</span>
              <span>{item.label}</span>
            </span>
            {item.badgeCount && item.badgeCount > 0 ? (
              <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-bold text-primary-foreground">
                {item.badgeCount}
              </span>
            ) : null}
          </Link>
        )
      })}
    </nav>
  )

  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[260px_minmax(0,1fr)]">
      {/* Desktop Sidebar */}
      <aside className="hidden border-r border-border bg-card lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:px-4 lg:py-5">
        <div className="mb-6 flex items-center justify-between px-2">
          <BrandLogo href="/" size="sm" />
          <Badge variant="outline" className="text-[11px]">
            {portalLabel}
          </Badge>
        </div>

        <div className="mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
          Workspace
        </div>
        <div className="flex-1 overflow-y-auto pr-1">{renderLinks()}</div>

        <div className="mt-auto space-y-4 pt-4">
          {helpCard ? (
            <div className="rounded-2xl bg-muted p-4">
              <p className="text-xs font-semibold text-foreground">{helpCard.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {helpCard.description}
              </p>
              <Link
                href={helpCard.href}
                className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                {helpCard.ctaLabel} <ExternalLink className="size-3" />
              </Link>
            </div>
          ) : null}

          <div className="flex items-center gap-3 border-t border-border pt-4">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-bold text-primary">
              {user.initials}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-foreground">{user.name}</p>
              <p className="truncate text-[11px] text-muted-foreground">{user.subtitle}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-foreground/40 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-card p-5 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <BrandLogo href="/" size="sm" />
              <button
                type="button"
                aria-label="Close navigation"
                onClick={() => setMobileOpen(false)}
                className="grid size-9 place-items-center rounded-xl border border-border text-muted-foreground"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              {renderLinks(() => setMobileOpen(false))}
            </div>
            <div className="mt-4 border-t border-border pt-4">
              <p className="text-xs font-semibold text-foreground">{user.name}</p>
              <p className="text-[11px] text-muted-foreground">{user.subtitle}</p>
            </div>
          </aside>
        </div>
      ) : null}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 border-b border-border bg-card/90 backdrop-blur-md">
          <div className="container mx-auto flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Open navigation menu"
                onClick={() => setMobileOpen(true)}
                className="grid size-9 place-items-center rounded-xl border border-border text-foreground lg:hidden"
              >
                <Menu className="size-4" />
              </button>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground sm:text-sm">
                <Link href={portalHref} className="font-medium hover:text-foreground">
                  {portalLabel}
                </Link>
                <ChevronRight className="size-3.5" />
                <span className="font-semibold text-foreground">
                  {currentNav?.label ?? 'Overview'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <div className="hidden items-center gap-1 rounded-full border border-border bg-background p-1 md:flex">
                <Link
                  href="/student/dashboard"
                  className={cn(
                    'rounded-full px-2.5 py-1 text-xs font-medium transition-colors',
                    pathname.startsWith('/student')
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  Student
                </Link>
                <Link
                  href="/instructor"
                  className={cn(
                    'rounded-full px-2.5 py-1 text-xs font-medium transition-colors',
                    pathname.startsWith('/instructor')
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  Instructor
                </Link>
                <Link
                  href="/admin"
                  className={cn(
                    'rounded-full px-2.5 py-1 text-xs font-medium transition-colors',
                    pathname.startsWith('/admin')
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  Admin
                </Link>
              </div>

              {notificationHref ? (
                <Link
                  href={notificationHref}
                  aria-label="Notifications"
                  className="relative grid size-9 place-items-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:text-primary"
                >
                  <Bell className="size-4" />
                  {unreadCount > 0 ? (
                    <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-accent ring-2 ring-card" />
                  ) : null}
                </Link>
              ) : null}

              <Link
                href="/"
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
              >
                <Globe className="size-3.5 text-primary" />
                <span className="hidden sm:inline">Public Site</span>
              </Link>

              <button
                type="button"
                disabled={signingOut}
                onClick={handleSignOut}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:bg-muted disabled:opacity-60"
              >
                <LogOut className="size-3.5 text-muted-foreground" />
                <span className="hidden sm:inline">{signingOut ? 'Signing out…' : 'Sign out'}</span>
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 py-6 sm:py-8">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">{children}</div>
        </main>
      </div>
    </div>
  )
}
