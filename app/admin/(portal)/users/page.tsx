import { AdminUsersClient } from '@/features/admin/components/admin-users-client'
import { getAdminOverviewData } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default function AdminUsersPage() {
  const { users, courses } = getAdminOverviewData()
  return <AdminUsersClient initialUsers={users} availableCourses={courses} />
}
