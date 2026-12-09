import Link from 'next/link'
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Bot,
  CheckCircle2,
  ClipboardCheck,
  Video,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { PageHero } from '@/features/website/components/page-hero'

const FEATURE_BLOCKS = [
  {
    icon: BookOpen,
    tag: 'Interactive Learning',
    title: 'Multi-Format Course Learning Interface',
    description:
      'Deliver video lessons, rich text reading materials, and downloadable PDF/document handouts inside one distraction-free Courses → Modules → Lessons workspace.',
    highlights: [
      'Automatic resume from last accessed lesson',
      'One-click mark complete & prev/next flow',
      'Enrolment-gated student access',
    ],
  },
  {
    icon: Video,
    tag: 'Online Classes',
    title: 'Live Cohort Sessions & Office Hours',
    description:
      'Students view upcoming and completed schedules in one timeline and join external Zoom or Google Meet rooms with a single click.',
    highlights: [
      'Upcoming vs Completed session views',
      'Instructor, duration & topic details',
      'Integrated reminder notifications',
    ],
  },
  {
    icon: CheckCircle2,
    tag: 'Assessments & Quizzes',
    title: 'Interactive Quizzes with Instant Feedback',
    description:
      'Support multiple-choice and True/False assessments with automated grading, score breakdowns, explanations, and full attempt history.',
    highlights: [
      'MCQ & True/False question types',
      'Immediate score & pass/fail badge',
      'Question-level review explanations',
    ],
  },
  {
    icon: ClipboardCheck,
    tag: 'Assignments',
    title: 'Structured Task Submissions & Grading',
    description:
      'Publish detailed assignment briefs and deadlines, collect student file uploads, and return instructor marks and constructive feedback.',
    highlights: [
      'Pending, Submitted & Graded status flow',
      'File attachment & submission notes',
      'Instructor review queue in /instructor',
    ],
  },
  {
    icon: BarChart3,
    tag: 'Progress Tracking',
    title: 'Real-Time Lesson & Course Analytics',
    description:
      'Keep learners motivated with overall progress percentages, course completion status, learning streaks, and recently accessed shortcuts.',
    highlights: [
      'Lesson-level completion tracking',
      'Status labels: Not Started / In Progress / Completed',
      'Unified Student Dashboard overview',
    ],
  },
  {
    icon: Award,
    tag: 'Certificates & AI Assistance',
    title: 'Verified PDF Certificates & AI Study Readiness',
    description:
      'Auto-generate downloadable PDF certificates upon course completion, alongside an architecture ready for AI tutoring and adaptive practice.',
    highlights: [
      'Instant PDF certificate download',
      'Unique verification code per credential',
      'AI-assisted study workflows course included',
    ],
  },
]

export default function FeaturesPage() {
  return (
    <>
      <PageHero
        badge={
          <>
            <Bot className="size-3.5 text-accent" /> Platform Capabilities
          </>
        }
        title="Every core LMS workflow, crafted for clarity and speed."
        description="Explore the capabilities powering LearnSphere’s Public Website, Student Web Application, and scalable Instructor & Admin portals."
      />

      <section className="py-8 pb-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {FEATURE_BLOCKS.map((block) => {
              const Icon = block.icon
              return (
                <Card key={block.title} className="flex flex-col p-6">
                  <div className="flex items-center justify-between">
                    <span className="grid size-11 place-items-center rounded-xl bg-muted text-primary">
                      <Icon className="size-5" />
                    </span>
                    <Badge variant="outline">{block.tag}</Badge>
                  </div>
                  <h2 className="mt-5 text-lg font-bold text-foreground">{block.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {block.description}
                  </p>
                  <ul className="mt-5 space-y-2 border-t border-border pt-4 text-xs font-medium text-foreground">
                    {block.highlights.map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <CheckCircle2 className="size-3.5 shrink-0 text-primary" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              )
            })}
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/student/dashboard"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground"
            >
              Launch Student Demo <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/courses"
              className="inline-flex h-11 items-center rounded-full border border-border bg-card px-6 text-sm font-semibold text-foreground hover:bg-muted"
            >
              Browse Courses
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
