'use client'

import type { ReactNode } from 'react'
import {
  Bell,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  GraduationCap,
  LayoutDashboard,
  UserRound,
} from 'lucide-react'
import { PortalShell, type PortalNavItem } from '@/components/shared/portal-shell'

export function StudentPortalShell({
  user,
  unreadCount,
  children,
}: {
  user: { name: string; subtitle: string; initials: string }
  unreadCount: number
  children: ReactNode
}) {
  const navItems: PortalNavItem[] = [
    { label: 'Dashboard', href: '/student/dashboard', icon: <LayoutDashboard /> },
    { label: 'My Courses', href: '/student/courses', icon: <BookOpen /> },
    { label: 'Assessments', href: '/student/assessments', icon: <CheckCircle2 /> },
    { label: 'Assignments', href: '/student/assignments', icon: <ClipboardCheck /> },
    { label: 'Online Classes', href: '/student/classes', icon: <CalendarDays /> },
    { label: 'Certificates', href: '/student/certificates', icon: <GraduationCap /> },
    {
      label: 'Notifications',
      href: '/student/notifications',
      icon: <Bell />,
      badgeCount: unreadCount,
    },
    { label: 'Profile', href: '/student/profile', icon: <UserRound /> },
  ]

  return (
    <PortalShell
      portalLabel="Student App"
      portalHref="/student/dashboard"
      navItems={navItems}
      user={user}
      notificationHref="/student/notifications"
      unreadCount={unreadCount}
      helpCard={{
        title: 'Explore more courses',
        description: 'Browse free and paid programmes in the public course catalog.',
        href: '/courses',
        ctaLabel: 'Browse Catalog',
      }}
    >
      {children}
    </PortalShell>
  )
}
