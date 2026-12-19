import type { ReactNode } from 'react'
import { AdminPortalShell } from '@/features/admin/components/admin-portal-shell'
import { getCurrentAdminContext } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default function AdminLayout({ children }: { children: ReactNode }) {
  const adminContext = getCurrentAdminContext()
  return (
    <AdminPortalShell adminContext={adminContext}>{children}</AdminPortalShell>
  )
}
