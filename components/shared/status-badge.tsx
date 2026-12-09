import { Badge } from '@/components/ui/badge'

const STATUS_MAP: Record<
  string,
  'default' | 'secondary' | 'accent' | 'success' | 'warning' | 'destructive' | 'outline'
> = {
  Completed: 'success',
  Passed: 'success',
  Graded: 'success',
  published: 'success',
  Active: 'success',
  'In Progress': 'default',
  Submitted: 'default',
  upcoming: 'default',
  'Not Started': 'outline',
  Pending: 'warning',
  review: 'warning',
  Onboarding: 'warning',
  draft: 'outline',
  completed: 'secondary',
  Inactive: 'destructive',
  Suspended: 'destructive',
  Failed: 'destructive',
}

export function StatusBadge({ status }: { status: string }) {
  const variant = STATUS_MAP[status] ?? 'secondary'
  const formatted = status.charAt(0).toUpperCase() + status.slice(1)
  return <Badge variant={variant}>{formatted}</Badge>
}
