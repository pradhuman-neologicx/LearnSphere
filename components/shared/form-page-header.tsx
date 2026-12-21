import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export function FormPageHeader({
  backHref,
  backLabel,
  eyebrow,
  title,
  description,
}: {
  backHref: string
  backLabel: string
  eyebrow: string
  title: string
  description: string
}) {
  return (
    <div>
      <Link
        href={backHref}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="size-3.5" />
        {backLabel}
      </Link>
      <p className="mt-3 text-xs font-bold uppercase tracking-wider text-primary">
        {eyebrow}
      </p>
      <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
        {title}
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">{description}</p>
    </div>
  )
}
