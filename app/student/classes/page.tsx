import { ClassesClient } from '@/features/student/components/classes-client'
import { getMockDb } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default function StudentClassesPage() {
  const db = getMockDb()
  return <ClassesClient initialClasses={db.classes} />
}
