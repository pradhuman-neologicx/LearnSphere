import type { ReactNode } from 'react'
import { InstructorPortalShell } from '@/features/instructor/components/instructor-portal-shell'
import { getInstructorOverviewData } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default function InstructorLayout({ children }: { children: ReactNode }) {
  const { instructor } = getInstructorOverviewData()

  return (
    <InstructorPortalShell
      name={instructor.name}
      subtitle={instructor.title}
      initials={instructor.avatarInitials}
    >
      {children}
    </InstructorPortalShell>
  )
}
