'use client'

import Link from 'next/link'
import { ArrowRight, CheckCircle2, GraduationCap, Layers, Search, SlidersHorizontal } from 'lucide-react'
import { StatCard } from '@/components/shared/stat-card'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import type { MasterKind } from '@/lib/api/types'
import { cn } from '@/lib/utils'

export type MasterTabMeta = {
  kind: Exclude<MasterKind, 'instructor'>
  label: string
  singular: string
  subtitleLabel: string
  subtitlePlaceholder: string
  icon: typeof Layers
}

export function AdminMastersHeaderSection({
  tabs,
  activeKind,
  currentMeta,
  stats,
  query,
  statusFilter,
  notice,
  instructorSummary,
  onTabChange,
  onQueryChange,
  onStatusFilterChange,
}: {
  tabs: MasterTabMeta[]
  activeKind: Exclude<MasterKind, 'instructor'>
  currentMeta: MasterTabMeta
  stats: { total: number; active: number; inactive: number }
  query: string
  statusFilter: 'all' | 'Active' | 'Inactive'
  notice: string
  instructorSummary?: { total: number; active: number }
  onTabChange: (kind: Exclude<MasterKind, 'instructor'>) => void
  onQueryChange: (q: string) => void
  onStatusFilterChange: (status: 'all' | 'Active' | 'Inactive') => void
}) {
  return (
    <>
      <Card className="flex flex-col justify-between gap-3 border-primary/20 bg-primary/5 p-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3 sm:items-center">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
            <GraduationCap className="size-4" />
          </span>
          <div>
            <p className="text-xs font-bold text-foreground">
              Instructors are managed in Users &amp; Roles
            </p>
            <p className="text-xs text-muted-foreground">
              Keep instructor accounts, status, bios, and assigned courses in one place — no
              duplicate records.
              {instructorSummary
                ? ` Currently ${instructorSummary.active} active of ${instructorSummary.total} total instructors.`
                : ''}
            </p>
          </div>
        </div>
        <Link
          href="/admin/users?role=instructor"
          className="inline-flex h-9 shrink-0 items-center gap-1.5 self-start rounded-full border border-border bg-card px-4 text-xs font-semibold text-foreground transition-colors hover:bg-muted sm:self-center"
        >
          Manage Instructors <ArrowRight className="size-3.5 text-primary" />
        </Link>
      </Card>

      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const Icon = tab.icon
          return (
            <button
              key={tab.kind}
              type="button"
              onClick={() => onTabChange(tab.kind)}
              className={cn(
                'inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-colors',
                activeKind === tab.kind
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-card text-foreground hover:bg-muted',
              )}
            >
              <Icon className="size-3.5" /> {tab.label}
            </button>
          )
        })}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label={`Total ${currentMeta.label}`}
          value={stats.total}
          hint="Configured options"
          icon={<SlidersHorizontal className="size-4" />}
        />
        <StatCard
          label="Active Values"
          value={stats.active}
          hint="Available in course dropdowns"
          icon={<CheckCircle2 className="size-4" />}
        />
        <StatCard
          label="Inactive Values"
          value={stats.inactive}
          hint="Hidden from new courses"
          icon={<Layers className="size-4" />}
        />
      </div>

      {notice ? (
        <div
          className="flex items-center gap-2 rounded-2xl border border-success-border bg-success-soft px-4 py-3 text-xs font-semibold text-success-text"
          role="status"
        >
          <CheckCircle2 className="size-4 shrink-0" />
          <span>{notice}</span>
        </div>
      ) : null}

      <Card className="p-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-8">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder={`Search ${currentMeta.label.toLowerCase()}…`}
              aria-label={`Search ${currentMeta.label}`}
              className="pl-10"
            />
          </div>

          <div className="flex items-center gap-1.5 rounded-xl bg-muted p-1 md:col-span-4">
            {(['all', 'Active', 'Inactive'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => onStatusFilterChange(tab)}
                className={cn(
                  'flex-1 rounded-lg py-2 text-xs font-semibold capitalize transition-colors',
                  statusFilter === tab
                    ? 'bg-card text-primary shadow-xs'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </Card>
    </>
  )
}
