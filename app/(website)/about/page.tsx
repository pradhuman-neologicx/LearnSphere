import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  HeartHandshake,
  Layers,
  Lightbulb,
  ShieldCheck,
  Sparkles,
  Target,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { PageHero } from "@/features/website/components/page-hero";

const DIFFERENTIATORS = [
  {
    icon: Compass,
    title: "Structured Modules → Lessons",
    description:
      "Every course breaks complex topics into digestible chapters, combining video, readable notes, and downloadable references.",
  },
  {
    icon: HeartHandshake,
    title: "Human + AI Guided Rhythm",
    description:
      "Live instructor workshops paired with AI-ready practice prompts keep learners supported between sessions.",
  },
  {
    icon: Lightbulb,
    title: "Practice Over Passive Watching",
    description:
      "Assessments, real assignments, and instructor feedback turn theory into portfolio-ready competence.",
  },
  {
    icon: ShieldCheck,
    title: "Institutional Scalability",
    description:
      "Built on modular portals (public site, /student, /instructor, /admin) ready to grow with multi-cohort organizations.",
  },
];

const WHY_CHOOSE_REASONS = [
  {
    title: "Unified Learning & Assessment Workspace",
    description:
      "Video lessons, readable guides, PDF handouts, interactive quizzes, and file assignments live side by side.",
  },
  {
    title: "Resume-Ready Progress Tracking",
    description:
      "Every lesson completion is saved at the module level so learners pick up from their exact last accessed lesson.",
  },
  {
    title: "Live Cohort Engagement",
    description:
      "Built-in online class schedules with one-click meeting links, reminders, and upcoming vs. completed timelines.",
  },
  {
    title: "Instant Verified PDF Certificates",
    description:
      "Students automatically unlock downloadable PDF certificates with unique verification IDs upon course completion.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        badge="About LearnSphere"
        title="Learning should build clarity and confidence—not overwhelm."
        description="LearnSphere is a modern, AI-powered Learning Management System uniting public course discovery with an intuitive, structured student learning environment."
      />

      <section className="py-8">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-2">
            <Card className="p-7">
              <span className="grid size-11 place-items-center rounded-xl bg-primary/10 text-primary">
                <Target className="size-5" />
              </span>
              <h2 className="mt-4 text-xl font-bold text-foreground">
                Our Vision
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                To empower educational institutions, training academies, and
                independent learners with one calm, scalable digital campus
                where curiosity turns into verified mastery.
              </p>
            </Card>

            <Card className="p-7">
              <span className="grid size-11 place-items-center rounded-xl bg-accent/15 text-warning-text">
                <Layers className="size-5" />
              </span>
              <h2 className="mt-4 text-xl font-bold text-foreground">
                Our Mission
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Replace fragmented spreadsheets, scattered video links, and
                static PDFs with a cohesive platform connecting structured
                lessons, live classes, quizzes, assignments, and certificates.
              </p>
            </Card>
          </div>
        </div>
      </section>

      <section className="py-10 sm:py-14">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-wider text-primary">
              Key Differentiators
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Built for modern learners &amp; teams
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {DIFFERENTIATORS.map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.title} className="p-6">
                  <span className="grid size-10 place-items-center rounded-xl bg-muted text-primary">
                    <Icon className="size-5" />
                  </span>
                  <h3 className="mt-4 text-base font-bold text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-10 sm:py-14">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-8 rounded-3xl border border-border bg-muted/60 p-7 sm:p-10 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                <Sparkles className="size-3.5 text-accent" /> Why Choose LearnSphere?
              </span>
              <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Designed for measurable growth and effortless adoption.
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Whether you are guiding a 30-person cohort or thousands of independent learners,
                LearnSphere keeps onboarding simple and completion rates high.
              </p>

              <div className="grid grid-cols-3 gap-3 pt-2">
                <div className="rounded-2xl border border-border bg-card p-3.5">
                  <p className="text-lg font-bold text-primary sm:text-xl">18.4k+</p>
                  <p className="text-[11px] font-medium text-muted-foreground">Active learners</p>
                </div>
                <div className="rounded-2xl border border-border bg-card p-3.5">
                  <p className="text-lg font-bold text-primary sm:text-xl">4.9/5</p>
                  <p className="text-[11px] font-medium text-muted-foreground">Course rating</p>
                </div>
                <div className="rounded-2xl border border-border bg-card p-3.5">
                  <p className="flex items-center gap-1 text-lg font-bold text-primary sm:text-xl">
                    <Award className="size-4 text-accent" /> PDF
                  </p>
                  <p className="text-[11px] font-medium text-muted-foreground">Certificates</p>
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {WHY_CHOOSE_REASONS.map((reason) => (
                <Card key={reason.title} className="p-5">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" />
                    <div>
                      <h3 className="text-sm font-bold text-foreground">{reason.title}</h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                        {reason.description}
                      </p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-8 pb-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <Card className="flex flex-col items-start justify-between gap-5 border-abyss-royal bg-gradient-to-br from-abyss-deep to-abyss p-7 text-on-abyss sm:flex-row sm:items-center sm:p-10">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">
                Explore the catalog or try the student workspace
              </h2>
              <p className="mt-1 text-sm text-on-abyss-muted">
                Experience how LearnSphere brings courses, quizzes, and live
                classes together.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/courses"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
              >
                Browse Courses <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex h-11 items-center rounded-full border border-on-abyss-border px-5 text-sm font-semibold text-on-abyss hover:bg-on-abyss/10"
              >
                Contact Team
              </Link>
            </div>
          </Card>
        </div>
      </section>
    </>
  );
}
