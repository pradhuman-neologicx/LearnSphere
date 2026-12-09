import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Bot,
  CheckCircle2,
  Code2,
  Compass,
  Layers3,
  Lightbulb,
  Play,
  Quote,
  Sparkles,
  Video,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { CourseCard } from './course-card'
import { getWebsiteHomeData } from '@/lib/mock/store'

const CATEGORY_ICONS = [Layers3, Code2, Lightbulb, Compass, Sparkles]

const PLATFORM_FEATURES = [
  {
    icon: BookOpen,
    title: 'Interactive Learning Paths',
    description:
      'Courses organized into clean Modules → Lessons with video, text guides, and downloadable resources.',
  },
  {
    icon: Video,
    title: 'Live Online Classes',
    description:
      'Scheduled cohort sessions, office hours, and one-click external meeting access for students.',
  },
  {
    icon: CheckCircle2,
    title: 'Assessments & Quizzes',
    description:
      'Multiple-choice and True/False quizzes with automated scoring, feedback, and attempt history.',
  },
  {
    icon: BarChart3,
    title: 'Lesson-Level Progress',
    description:
      'Resume right from your last accessed lesson while tracking module and overall completion.',
  },
  {
    icon: Award,
    title: 'Verified PDF Certificates',
    description:
      'Automatic certificate generation upon course completion with unique credential IDs.',
  },
  {
    icon: Bot,
    title: 'AI-Powered Study Assistance',
    description:
      'Built from the ground up to support guided AI tutoring, smart summaries, and adaptive practice.',
  },
]

export function WebsiteHomeView() {
  const { featuredCourses, categories, stats, testimonials } = getWebsiteHomeData()

  return (
    <>
      {/* Hero Section */}
      <section className="py-6 sm:py-10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-3xl border border-border bg-muted/70 p-6 sm:p-10 lg:p-14">
            <div className="grid items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <Badge className="mb-4 px-3 py-1 text-xs">
                  <Sparkles className="size-3.5 text-accent" /> AI-Powered Learning Management System
                </Badge>
                <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08]">
                  A unified digital space where{' '}
                  <span className="text-primary">learning builds momentum.</span>
                </h1>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                  Explore structured courses, attend live online classes, submit assignments, and
                  earn verified certificates—built for modern students and forward-thinking
                  institutions.
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3.5">
                  <Link
                    href="/courses"
                    className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm transition-transform hover:-translate-y-0.5"
                  >
                    Explore Courses <ArrowRight className="size-4" />
                  </Link>
                  <Link
                    href="/student/dashboard"
                    className="inline-flex h-12 items-center gap-2 rounded-full border border-border bg-card px-6 text-sm font-semibold text-foreground transition-colors hover:bg-background"
                  >
                    <Play className="size-4 text-primary" /> Open Student Demo
                  </Link>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                  <div className="flex -space-x-2">
                    {['AM', 'NR', 'MC', 'AO'].map((initials) => (
                      <span
                        key={initials}
                        className="grid size-8 place-items-center rounded-full border-2 border-card bg-primary text-[10px] font-bold text-primary-foreground"
                      >
                        {initials}
                      </span>
                    ))}
                  </div>
                  <p>
                    Trusted by <strong className="text-foreground">{stats.activeLearners}</strong>{' '}
                    learners across <strong className="text-foreground">{stats.partnerInstitutions}</strong>{' '}
                    institutions
                  </p>
                </div>
              </div>

              <div className="relative lg:col-span-6">
                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
                  <Image
                    src="/images/learn-hero.png"
                    alt="Student studying in LearnSphere digital workspace"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                </div>
                <div className="mt-4 flex items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-md sm:absolute sm:right-5 sm:bottom-5 sm:mt-0 sm:max-w-xs">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                    <BookOpen className="size-5" />
                  </span>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Resume Learning
                    </p>
                    <p className="text-sm font-bold text-foreground">
                      Product Design Foundations · 67%
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Learning Statistics */}
      <section className="py-6">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { label: 'Active Learners', value: stats.activeLearners },
              { label: 'Curated Courses', value: stats.expertCourses },
              { label: 'Partner Institutions', value: stats.partnerInstitutions },
              { label: 'Learner Rating', value: stats.completionSatisfaction },
            ].map((item) => (
              <Card key={item.label} className="p-5 text-center sm:text-left">
                <p className="text-2xl font-bold tracking-tight text-primary sm:text-3xl">
                  {item.value}
                </p>
                <p className="mt-1 text-xs font-medium text-muted-foreground sm:text-sm">
                  {item.label}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Courses */}
      <section className="py-14 sm:py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-primary">
                Featured Programmes
              </p>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Courses designed for practical mastery
              </h2>
              <p className="mt-2 max-w-xl text-sm text-muted-foreground">
                Start with free foundational courses or enrol in instructor-guided cohorts across
                design, technology, leadership, and communication.
              </p>
            </div>
            <Link
              href="/courses"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
            >
              Browse all courses <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featuredCourses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="py-8 sm:py-12">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-7">
            <p className="text-xs font-bold uppercase tracking-wider text-primary">
              Popular Categories
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Explore paths across every discipline
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {categories.map((cat, idx) => {
              const Icon = CATEGORY_ICONS[idx % CATEGORY_ICONS.length]
              return (
                <Link
                  key={cat.name}
                  href={`/courses?category=${encodeURIComponent(cat.name)}`}
                  className="group"
                >
                  <Card className="h-full p-5 transition-all hover:border-primary/40 hover:shadow-sm">
                    <span className="grid size-11 place-items-center rounded-xl bg-muted text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                      <Icon className="size-5" />
                    </span>
                    <h3 className="mt-4 text-sm font-bold text-foreground">{cat.name}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {cat.description}
                    </p>
                    <p className="mt-3 text-xs font-semibold text-primary">
                      {cat.count} {cat.count === 1 ? 'course' : 'courses'} →
                    </p>
                  </Card>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {/* Platform Features & Benefits */}
      <section className="py-12 sm:py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-foreground p-7 text-card sm:p-12">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-accent">
                  Why LearnSphere
                </p>
                <h2 className="mt-2 max-w-xl text-2xl font-bold tracking-tight sm:text-3xl">
                  Everything students and educators need in one cohesive workspace.
                </h2>
              </div>
              <Link
                href="/features"
                className="inline-flex h-10 items-center gap-2 self-start rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Explore all features <ArrowRight className="size-3.5" />
              </Link>
            </div>

            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {PLATFORM_FEATURES.map((feat) => {
                const Icon = feat.icon
                return (
                  <div
                    key={feat.title}
                    className="rounded-2xl border border-white/10 bg-white/5 p-5 transition-colors hover:bg-white/10"
                  >
                    <span className="grid size-10 place-items-center rounded-xl bg-primary/20 text-accent">
                      <Icon className="size-5" />
                    </span>
                    <h3 className="mt-4 text-base font-semibold text-white">{feat.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                      {feat.description}
                    </p>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-10 sm:py-14">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <p className="text-xs font-bold uppercase tracking-wider text-primary">
              Learner & Institution Stories
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Built to support real learning outcomes
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {testimonials.map((item) => (
              <Card key={item.id} className="flex flex-col justify-between p-6">
                <div>
                  <Quote className="size-6 text-accent" />
                  <p className="mt-4 text-sm leading-relaxed text-foreground">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                </div>
                <div className="mt-6 border-t border-border pt-4">
                  <p className="text-sm font-bold text-foreground">{item.author}</p>
                  <p className="text-xs text-muted-foreground">{item.role}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-10 pb-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <Card className="flex flex-col items-start justify-between gap-6 border-primary/20 bg-muted/60 p-7 sm:flex-row sm:items-center sm:p-10">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Ready to experience LearnSphere?
              </h2>
              <p className="mt-1.5 max-w-xl text-sm text-muted-foreground">
                Create a free student account, preview the interactive learning interface, or reach
                out for an institutional product walkthrough.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/register"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground"
              >
                Create Free Account <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex h-11 items-center rounded-full border border-border bg-card px-5 text-sm font-semibold text-foreground hover:bg-background"
              >
                Contact Sales
              </Link>
            </div>
          </Card>
        </div>
      </section>
    </>
  )
}
