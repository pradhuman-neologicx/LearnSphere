import Image from 'next/image'
import Link from 'next/link'
import { cn } from '@/lib/utils'

export function BrandLogo({
  href = '/',
  size = 'md',
  className,
}: {
  href?: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
}) {
  const dimensions =
    size === 'sm'
      ? 'h-12 w-32'
      : size === 'lg'
        ? 'h-20 w-56'
        : 'h-16 w-44'

  return (
    <Link
      href={href}
      aria-label="LearnSphere Home"
      className={cn('inline-flex shrink-0 items-center gap-2.5', className)}
    >
      <Image
        src="/logo.png"
        alt="LearnSphere"
        width={240}
        height={130}
        priority
        className={cn('object-contain object-left', dimensions)}
      />
    </Link>
  )
}
