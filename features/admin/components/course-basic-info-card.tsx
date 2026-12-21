'use client'

import Link from 'next/link'
import { Card } from '@/components/ui/card'
import { Input, Select, Textarea } from '@/components/ui/input'
import { LockedInstitutionField } from '@/features/admin/components/locked-institution-field'
import type { Course, CourseMastersBundle, CourseModule, Institution } from '@/lib/api/types'
import { cn } from '@/lib/utils'

const THUMBNAIL_PRESETS = [
  { label: 'Design', url: '/images/course-design.png' },
  { label: 'Data & Tech', url: '/images/course-data.png' },
  { label: 'Leadership', url: '/images/course-leadership.png' },
  { label: 'Writing', url: '/images/course-writing.png' },
  { label: 'Campus', url: '/images/learn-hero.png' },
]

export type CourseBasicFormState = {
  title: string
  subtitle: string
  description: string
  category: string
  level: string
  institutionId: string
  instructorId: string
  duration: string
  isFree: boolean
  price: number
  image: string
  status: Course['status']
  objectives: string[]
  modules: CourseModule[]
}

export function CourseBasicInfoCard({
  course,
  formState,
  masters,
  institutions,
  lockedInstitutionId,
  lockedInstitutionName,
  onPatch,
}: {
  course?: Course
  formState: CourseBasicFormState
  masters: CourseMastersBundle
  institutions: Institution[]
  lockedInstitutionId?: string
  lockedInstitutionName?: string
  onPatch: (updater: (prev: CourseBasicFormState) => CourseBasicFormState) => void
}) {
  return (
    <Card className="space-y-5 p-6">
      <h2 className="text-base font-bold text-foreground">Basic Information</h2>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="c-title" className="mb-1.5 block text-xs font-semibold">
            Course Title *
          </label>
          <Input
            id="c-title"
            value={formState.title}
            onChange={(e) => onPatch((s) => ({ ...s, title: e.target.value }))}
            placeholder="Product Design Systems"
            required
          />
        </div>
        <div>
          <label htmlFor="c-sub" className="mb-1.5 block text-xs font-semibold">
            Short Subtitle
          </label>
          <Input
            id="c-sub"
            value={formState.subtitle}
            onChange={(e) => onPatch((s) => ({ ...s, subtitle: e.target.value }))}
            placeholder="Design scalable components and patterns."
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {lockedInstitutionId ? (
          <LockedInstitutionField
            institutionName={lockedInstitutionName ?? 'Assigned Institution'}
            label="Partner Institution"
          />
        ) : (
          <div>
            <label htmlFor="c-inst-org" className="mb-1.5 block text-xs font-semibold">
              Partner Institution
            </label>
            <Select
              id="c-inst-org"
              value={formState.institutionId}
              onChange={(e) =>
                onPatch((s) => ({ ...s, institutionId: e.target.value }))
              }
              className="w-full"
            >
              <option value="">Unassigned</option>
              {institutions.map((org) => (
                <option key={org.id} value={org.id}>
                  {org.name}
                </option>
              ))}
            </Select>
          </div>
        )}

        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label htmlFor="c-inst" className="text-xs font-semibold">
              Instructor
            </label>
            <Link
              href="/admin/users?role=instructor"
              className="text-[11px] font-semibold text-primary hover:underline"
            >
              Manage
            </Link>
          </div>
          <Select
            id="c-inst"
            value={formState.instructorId}
            onChange={(e) =>
              onPatch((s) => ({ ...s, instructorId: e.target.value }))
            }
            className="w-full"
          >
            {course &&
            !masters.instructors.some((inst) => inst.id === formState.instructorId) ? (
              <option value={formState.instructorId}>
                {course.instructor} (Inactive)
              </option>
            ) : null}
            {masters.instructors.map((inst) => (
              <option key={inst.id} value={inst.id}>
                {inst.name}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <label htmlFor="c-status" className="mb-1.5 block text-xs font-semibold">
            Publish Status
          </label>
          <Select
            id="c-status"
            value={formState.status}
            onChange={(e) =>
              onPatch((s) => ({
                ...s,
                status: e.target.value as Course['status'],
              }))
            }
            className="w-full"
          >
            <option value="published">Published</option>
            <option value="review">In Review</option>
            <option value="draft">Draft</option>
          </Select>
        </div>

        <div>
          <label htmlFor="c-cat" className="mb-1.5 block text-xs font-semibold">
            Category
          </label>
          <Select
            id="c-cat"
            value={formState.category}
            onChange={(e) => onPatch((s) => ({ ...s, category: e.target.value }))}
            className="w-full"
          >
            {masters.categories.map((cat) => (
              <option key={cat.id} value={cat.name}>
                {cat.name}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <label htmlFor="c-lvl" className="mb-1.5 block text-xs font-semibold">
            Level
          </label>
          <Select
            id="c-lvl"
            value={formState.level}
            onChange={(e) => onPatch((s) => ({ ...s, level: e.target.value }))}
            className="w-full"
          >
            {masters.levels.map((lvl) => (
              <option key={lvl.id} value={lvl.name}>
                {lvl.name}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <label htmlFor="c-dur" className="mb-1.5 block text-xs font-semibold">
            Duration
          </label>
          <Select
            id="c-dur"
            value={formState.duration}
            onChange={(e) => onPatch((s) => ({ ...s, duration: e.target.value }))}
            className="w-full"
          >
            {masters.durations.map((dur) => (
              <option key={dur.id} value={dur.name}>
                {dur.name}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-border bg-background/60 p-4">
          <span className="block text-xs font-semibold">Pricing</span>
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onPatch((s) => ({ ...s, isFree: true, price: 0 }))}
              className={cn(
                'rounded-full px-4 py-1.5 text-xs font-semibold',
                formState.isFree
                  ? 'bg-emerald-600 text-white'
                  : 'border border-border bg-card text-foreground',
              )}
            >
              Free Course
            </button>
            <button
              type="button"
              onClick={() =>
                onPatch((s) => ({
                  ...s,
                  isFree: false,
                  price: s.price > 0 ? s.price : 49,
                }))
              }
              className={cn(
                'rounded-full px-4 py-1.5 text-xs font-semibold',
                !formState.isFree
                  ? 'bg-primary text-primary-foreground'
                  : 'border border-border bg-card text-foreground',
              )}
            >
              Paid Course
            </button>
            {!formState.isFree ? (
              <div className="relative">
                <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-xs font-semibold text-muted-foreground">
                  ₹
                </span>
                <Input
                  type="number"
                  min={1}
                  value={formState.price}
                  onChange={(e) =>
                    onPatch((s) => ({ ...s, price: Number(e.target.value) || 1 }))
                  }
                  aria-label="Course price INR"
                  className="h-9 w-28 pl-7"
                />
              </div>
            ) : null}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-background/60 p-4">
          <span className="block text-xs font-semibold">Course Thumbnail</span>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {THUMBNAIL_PRESETS.map((preset) => (
              <button
                key={preset.url}
                type="button"
                onClick={() => onPatch((s) => ({ ...s, image: preset.url }))}
                className={cn(
                  'rounded-full border px-3 py-1 text-xs font-semibold',
                  formState.image === preset.url
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-card text-foreground',
                )}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div>
        <label htmlFor="c-desc" className="mb-1.5 block text-xs font-semibold">
          Course Description
        </label>
        <Textarea
          id="c-desc"
          value={formState.description}
          onChange={(e) => onPatch((s) => ({ ...s, description: e.target.value }))}
          placeholder="Describe the course overview, real projects, and learner expectations…"
          className="min-h-28"
        />
      </div>
    </Card>
  )
}
