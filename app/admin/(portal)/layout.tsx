import type { ReactNode } from 'react'
import { AdminPortalShell } from '@/features/admin/components/admin-portal-shell'

export const dynamic = 'force-dynamic'

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <AdminPortalShell>{children}</AdminPortalShell>
}
