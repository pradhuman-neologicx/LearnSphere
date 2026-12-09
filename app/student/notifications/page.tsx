import { NotificationsClient } from '@/features/student/components/notifications-client'
import { getMockDb } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default function StudentNotificationsPage() {
  const db = getMockDb()
  return <NotificationsClient initialNotifications={db.notifications} />
}
