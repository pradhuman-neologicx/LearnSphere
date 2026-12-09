import type { ReactNode } from 'react'
import { StudentPortalShell } from '@/features/student/components/student-portal-shell'
import { getMockDb } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default function StudentLayout({ children }: { children: ReactNode }) {
  const db = getMockDb()
  const unreadCount = db.notifications.filter((n) => !n.read).length
  const initials = db.studentProfile.name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <StudentPortalShell
      user={{
        name: db.studentProfile.name,
        subtitle: db.studentProfile.roleTitle,
        initials,
      }}
      unreadCount={unreadCount}
    >
      {children}
    </StudentPortalShell>
  )
}
