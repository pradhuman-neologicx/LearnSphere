'use client'

import { useEffect, useRef, useState } from 'react'
import { BookOpen, RotateCcw, Search, SlidersHorizontal } from 'lucide-react'
import { EmptyState } from '@/components/shared/empty-state'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { websiteService } from '@/lib/api/services'
import type { Course } from '@/lib/api/types'
import { CourseCard } from './course-card'

export function CoursesCatalogClient({
  initialCourses,
  initialCategory = 'All',
  initialCategories = ['Design', 'Data & Technology', 'Business', 'Writing', 'AI & Productivity'],
  initialLevels = ['Beginner', 'Intermediate', 'Advanced'],
}: {
  initialCourses: Course[]
  initialCategory?: string
  initialCategories?: string[]
  initialLevels?: string[]
}) {
  const [categories, setCategories] = useState<string[]>(['All', ...initialCategories])
  const [levels, setLevels] = useState<string[]>(['All', ...initialLevels])
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState(initialCategory)
  const [level, setLevel] = useState('All')
  const [pricing, setPricing] = useState<'all' | 'free' | 'paid'>('all')
  const [courses, setCourses] = useState<Course[]>(initialCourses)
  const [loading, setLoading] = useState(false)
  const pendingRequestsRef = useRef(0)

  useEffect(() => {
    setCategory(initialCategory)
  }, [initialCategory])

  useEffect(() => {
    websiteService
      .getCourseFilters()
      .then((res) => {
        setCategories(['All', ...res.data.categories])
        setLevels(['All', ...res.data.levels])
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    let cancelled = false
    const timer = window.setTimeout(async () => {
      pendingRequestsRef.current += 1
      setLoading(true)
      try {
        const res = await websiteService.getCourses({
          q: query || undefined,
          category: category === 'All' ? undefined : category,
          level: level === 'All' ? undefined : level,
          pricing,
        })
        if (!cancelled) setCourses(res.data)
      } catch {
        // Keep current courses if the request fails
      } finally {
        pendingRequestsRef.current = Math.max(0, pendingRequestsRef.current - 1)
        setLoading(pendingRequestsRef.current > 0)
      }
    }, 150)

    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [query, category, level, pricing])

  function resetFilters() {
    setQuery('')
    setCategory('All')
    setLevel('All')
    setPricing('all')
  }

  return (
    <div className="space-y-8">
      {/* Filter Bar */}
      <div className="rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-5">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by course title, topic, or instructor…"
              aria-label="Search courses"
              className="pl-10"
            />
          </div>

          <div className="md:col-span-3">
            <Select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Filter by category"
              className="w-full"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Categories' : cat}
                </option>
              ))}
            </Select>
          </div>

          <div className="md:col-span-2">
            <Select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              aria-label="Filter by level"
              className="w-full"
            >
              {levels.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl === 'All' ? 'All Levels' : lvl}
                </option>
              ))}
            </Select>
          </div>

          <div className="md:col-span-2">
            <Select
              value={pricing}
              onChange={(e) => setPricing(e.target.value as 'all' | 'free' | 'paid')}
              aria-label="Filter by pricing"
              className="w-full"
            >
              <option value="all">Free & Paid</option>
              <option value="free">Free Only</option>
              <option value="paid">Paid Courses</option>
            </Select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <SlidersHorizontal className="size-3.5 text-primary" />
            {loading ? 'Updating results…' : `Showing ${courses.length} course${courses.length === 1 ? '' : 's'}`}
          </span>
          {(query || category !== 'All' || level !== 'All' || pricing !== 'all') && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
            >
              <RotateCcw className="size-3" /> Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Results Grid */}
      {courses.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<BookOpen className="size-6" />}
          title="No matching courses found"
          description="Try adjusting your search keywords, level, or category filter to discover more programmes."
          action={
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground"
            >
              Reset all filters
            </button>
          }
        />
      )}
    </div>
  )
}
