'use client'

import type { ReactNode } from 'react'
import {
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  LayoutDashboard,
  Users,
} from 'lucide-react'
import { PortalShell, type PortalNavItem } from '@/components/shared/portal-shell'

export function InstructorPortalShell({
  name,
  subtitle,
  initials,
  children,
}: {
  name: string
  subtitle: string
  initials: string
  children: ReactNode
}) {
  const navItems: PortalNavItem[] = [
    { label: 'Overview', href: '/instructor', icon: <LayoutDashboard /> },
    { label: 'Courses', href: '/instructor/courses', icon: <BookOpen /> },
    { label: 'Live Classes', href: '/instructor/classes', icon: <CalendarDays /> },
    { label: 'Assignments', href: '/instructor/assignments', icon: <ClipboardCheck /> },
    { label: 'Assessments', href: '/instructor/assessments', icon: <CheckCircle2 /> },
    { label: 'Students', href: '/instructor/students', icon: <Users /> },
  ]

  return (
    <PortalShell
      portalLabel="Instructor"
      portalHref="/instructor"
      navItems={navItems}
      user={{ name, subtitle, initials }}
      helpCard={{
        title: 'Preview Student View',
        description: 'Inspect how your lessons and graded assignments appear to learners.',
        href: '/student/dashboard',
        ctaLabel: 'Open Student App',
      }}
    >
      {children}
    </PortalShell>
  )
}
