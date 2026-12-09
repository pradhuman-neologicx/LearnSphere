import type { ReactNode } from 'react'
import { WebsiteShell } from '@/features/website/components/website-shell'

export default function WebsiteLayout({ children }: { children: ReactNode }) {
  return <WebsiteShell>{children}</WebsiteShell>
}
