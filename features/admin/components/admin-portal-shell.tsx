'use client'

import type { ReactNode } from 'react'
import {
  BookOpen,
  Building2,
  Database,
  LayoutDashboard,
  Settings,
  Users,
} from 'lucide-react'
import { PortalShell, type PortalNavItem } from '@/components/shared/portal-shell'

export function AdminPortalShell({ children }: { children: ReactNode }) {
  const navItems: PortalNavItem[] = [
    { label: 'Overview', href: '/admin', icon: <LayoutDashboard /> },
    { label: 'Users & Roles', href: '/admin/users', icon: <Users /> },
    { label: 'Courses', href: '/admin/courses', icon: <BookOpen /> },
    { label: 'Masters', href: '/admin/masters', icon: <Database /> },
    { label: 'Institutions', href: '/admin/institutions', icon: <Building2 /> },
    { label: 'Settings & API', href: '/admin/settings', icon: <Settings /> },
  ]

  return (
    <PortalShell
      portalLabel="Admin"
      portalHref="/admin"
      navItems={navItems}
      user={{
        name: 'Platform Admin',
        subtitle: 'System Governance',
        initials: 'PA',
      }}
      helpCard={{
        title: 'Backend Ready Config',
        description: 'View active API endpoints and swap mock routes to production.',
        href: '/admin/settings',
        ctaLabel: 'API Settings',
      }}
    >
      {children}
    </PortalShell>
  )
}
