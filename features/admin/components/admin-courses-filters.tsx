'use client'

import { Building2, Search } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Input, Select } from '@/components/ui/input'
import type { CourseMastersBundle, Institution } from '@/lib/api/types'

export function AdminCoursesFilters({
  query,
  categoryFilter,
  institutionFilter,
  levelFilter,
  pricingFilter,
  statusFilter,
  masters,
  institutions,
  isSuperAdmin,
  scopedInstitutionName,
  onQueryChange,
  onCategoryChange,
  onInstitutionChange,
  onLevelChange,
  onPricingChange,
  onStatusChange,
}: {
  query: string
  categoryFilter: string
  institutionFilter: string
  levelFilter: string
  pricingFilter: 'all' | 'free' | 'paid'
  statusFilter: string
  masters: CourseMastersBundle
  institutions: Institution[]
  isSuperAdmin: boolean
  scopedInstitutionName?: string
  onQueryChange: (val: string) => void
  onCategoryChange: (val: string) => void
  onInstitutionChange: (val: string) => void
  onLevelChange: (val: string) => void
  onPricingChange: (val: 'all' | 'free' | 'paid') => void
  onStatusChange: (val: string) => void
}) {
  return (
    <Card className="p-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-12">
        <div className="relative sm:col-span-2 lg:col-span-3">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search course, instructor, institution…"
            aria-label="Search courses"
            className="pl-10"
          />
        </div>

        <div className="lg:col-span-2">
          <Select
            value={categoryFilter}
            onChange={(e) => onCategoryChange(e.target.value)}
            aria-label="Filter by category"
            className="w-full"
          >
            <option value="all">All Categories</option>
            {masters.categories.map((cat) => (
              <option key={cat.id} value={cat.name}>
                {cat.name}
              </option>
            ))}
          </Select>
        </div>

        {isSuperAdmin ? (
          <div className="lg:col-span-2">
            <Select
              value={institutionFilter}
              onChange={(e) => onInstitutionChange(e.target.value)}
              aria-label="Filter by institution"
              className="w-full"
            >
              <option value="all">All Institutions</option>
              <option value="unassigned">Unassigned</option>
              {institutions.map((org) => (
                <option key={org.id} value={org.id}>
                  {org.name}
                </option>
              ))}
            </Select>
          </div>
        ) : (
          <div className="flex items-center gap-2 rounded-xl border border-border bg-muted/60 px-3 text-xs font-semibold text-foreground lg:col-span-2">
            <Building2 className="size-3.5 shrink-0 text-primary" />
            <span className="truncate">{scopedInstitutionName ?? 'Your Institution'}</span>
          </div>
        )}

        <div className="lg:col-span-2">
          <Select
            value={levelFilter}
            onChange={(e) => onLevelChange(e.target.value)}
            aria-label="Filter by level"
            className="w-full"
          >
            <option value="all">All Levels</option>
            {masters.levels.map((lvl) => (
              <option key={lvl.id} value={lvl.name}>
                {lvl.name}
              </option>
            ))}
          </Select>
        </div>

        <div className="lg:col-span-1">
          <Select
            value={pricingFilter}
            onChange={(e) => onPricingChange(e.target.value as 'all' | 'free' | 'paid')}
            aria-label="Filter by pricing"
            className="w-full"
          >
            <option value="all">All</option>
            <option value="free">Free</option>
            <option value="paid">Paid</option>
          </Select>
        </div>

        <div className="lg:col-span-2">
          <Select
            value={statusFilter}
            onChange={(e) => onStatusChange(e.target.value)}
            aria-label="Filter by status"
            className="w-full"
          >
            <option value="all">All Status</option>
            <option value="published">Published</option>
            <option value="review">In Review</option>
            <option value="draft">Draft</option>
          </Select>
        </div>
      </div>
    </Card>
  )
}
