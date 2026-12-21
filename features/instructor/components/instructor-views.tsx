"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  Plus,
  Users,
  Video,
} from "lucide-react";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { DatePicker } from "@/components/ui/date-picker";
import { formatReadableDate, toIsoDateString } from "@/lib/date-utils";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { instructorService } from "@/lib/api/services";
import type { InstructorOverview } from "@/lib/api/types";

export function InstructorOverviewClient({
  data,
}: {
  data: InstructorOverview;
}) {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-primary">
          Instructor Portal
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Welcome, {data.instructor.name}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your courses, live cohort workshops, student submissions, and
          learner progress.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Active Courses"
          value={data.metrics.activeCourses}
          hint="Published in catalog"
          icon={<BookOpen className="size-4" />}
        />
        <StatCard
          label="Cohort Learners"
          value={data.metrics.totalStudents}
          hint="Active across tracks"
          icon={<Users className="size-4" />}
        />
        <StatCard
          label="Pending Reviews"
          value={data.metrics.pendingReviews}
          hint="Assignments awaiting marks"
          icon={<ClipboardCheck className="size-4" />}
        />
        <StatCard
          label="Upcoming Classes"
          value={data.metrics.upcomingSessions}
          hint="Scheduled live workshops"
          icon={<CalendarDays className="size-4" />}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-foreground">
              Student Progress Snapshot
            </h2>
            <Link
              href="/instructor/students"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              View roster <ArrowRight className="size-3.5" />
            </Link>
          </div>
          <div className="space-y-4">
            {data.students.map((student) => (
              <div
                key={student.id}
                className="flex flex-col gap-2 rounded-xl border border-border p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-sm font-bold text-foreground">
                    {student.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {student.courseTitle} · Avg score {student.averageScore}%
                  </p>
                </div>
                <div className="flex w-full items-center gap-3 sm:w-48">
                  <Progress value={student.progressPercent} />
                  <span className="text-xs font-bold text-foreground">
                    {student.progressPercent}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-foreground">
              Grading Queue
            </h2>
            <Link
              href="/instructor/assignments"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              Review all <ArrowRight className="size-3.5" />
            </Link>
          </div>
          <div className="space-y-3">
            {data.assignments.map((item) => {
              const subs = item.submissions ?? [];
              const submitted = subs.filter(
                (s) => s.status === "Submitted" || s.status === "Graded",
              ).length;
              const graded = subs.filter((s) => s.status === "Graded").length;
              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-border p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-foreground">
                      {item.title}
                    </p>
                    <StatusBadge status={item.status} />
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {item.courseTitle} · {submitted}/{subs.length} submitted ·{" "}
                    {graded} graded · Due {item.dueDate}
                  </p>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}

const DURATION_OPTIONS = [30, 45, 60, 90, 120] as const;

function buildTimeSlots(
  stepMinutes = 30,
): Array<{ value: string; label: string; minutes: number }> {
  const slots: Array<{ value: string; label: string; minutes: number }> = [];
  for (let total = 6 * 60; total <= 22 * 60; total += stepMinutes) {
    const h24 = Math.floor(total / 60);
    const m = total % 60;
    const suffix = h24 >= 12 ? "PM" : "AM";
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    const label = `${h12}:${String(m).padStart(2, "0")} ${suffix}`;
    slots.push({
      value: String(total),
      label,
      minutes: total,
    });
  }
  return slots;
}

const TIME_SLOTS = buildTimeSlots(30);

function formatMinutesAsTime(totalMinutes: number): string {
  const normalized = ((totalMinutes % (24 * 60)) + 24 * 60) % (24 * 60);
  const h24 = Math.floor(normalized / 60);
  const m = normalized % 60;
  const suffix = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${suffix}`;
}

export function InstructorClassesClient({
  data,
}: {
  data: InstructorOverview;
}) {
  const [createdClasses, setCreatedClasses] = useState<typeof data.classes>([]);
  const classes = [...createdClasses, ...data.classes];
  const [courseId, setCourseId] = useState(data.courses[0]?.id ?? "");
  const [sessionTitle, setSessionTitle] = useState("");
  const [dateIso, setDateIso] = useState(() => toIsoDateString(new Date()));
  const [startMinutes, setStartMinutes] = useState("1020"); // 5:00 PM
  const [durationMinutes, setDurationMinutes] = useState<number>(60);
  const [meetingUrl, setMeetingUrl] = useState("https://meet.google.com/new");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const startNum = Number(startMinutes);
  const endMinutes = startNum + durationMinutes;
  const computedTimeLabel = `${formatMinutesAsTime(startNum)} – ${formatMinutesAsTime(endMinutes)}`;
  const computedDateLabel = formatReadableDate(dateIso, true);
  const minTodayIso = toIsoDateString(new Date());

  async function handleSchedule(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!courseId) {
      setError("Please select one of your assigned courses.");
      return;
    }
    if (!sessionTitle.trim()) {
      setError("Please enter a session title.");
      return;
    }
    if (!dateIso) {
      setError("Please choose a date from the calendar.");
      return;
    }

    setBusy(true);
    try {
      const res = await instructorService.scheduleClass({
        courseId,
        title: sessionTitle.trim(),
        dateLabel: computedDateLabel,
        timeLabel: computedTimeLabel,
        duration: `${durationMinutes} min`,
        meetingUrl: meetingUrl.trim() || "https://meet.google.com/new",
        description:
          description.trim() || "Live cohort workshop and Q&A session.",
      });
      setCreatedClasses((prev) => [res.data, ...prev]);
      setNotice("Live session scheduled and published to the Student Portal.");
      setSessionTitle("");
      setDescription("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to schedule live class.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-primary">
          Live Teaching
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Online Classes Schedule
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Pick a date from the calendar, select start time and duration, and
          publish live workshops to your students.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="h-fit p-6 lg:col-span-5">
          <h2 className="flex items-center gap-2 text-base font-bold text-foreground">
            <Plus className="size-4 text-primary" /> Schedule New Class
          </h2>
          <form onSubmit={handleSchedule} className="mt-4 space-y-4">
            <div>
              <label
                htmlFor="inst-cls-course"
                className="mb-1.5 block text-xs font-semibold text-foreground"
              >
                Course
              </label>
              <Select
                id="inst-cls-course"
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                className="w-full"
              >
                {data.courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label
                htmlFor="inst-cls-title"
                className="mb-1.5 block text-xs font-semibold text-foreground"
              >
                Session Title
              </label>
              <Input
                id="inst-cls-title"
                value={sessionTitle}
                onChange={(e) => setSessionTitle(e.target.value)}
                placeholder="Portfolio Critique & Q&A"
                required
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="inst-cls-date"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Session Date
                </label>
                <DatePicker
                  id="inst-cls-date"
                  value={dateIso}
                  onChange={setDateIso}
                  minDate={minTodayIso}
                  placeholder="Pick a date"
                />
              </div>
              <div>
                <label
                  htmlFor="inst-cls-start"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Start Time
                </label>
                <Select
                  id="inst-cls-start"
                  value={startMinutes}
                  onChange={(e) => setStartMinutes(e.target.value)}
                  className="w-full"
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot.value} value={slot.value}>
                      {slot.label}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            {/* Duration Selection */}
            <div>
              <p className="mb-1.5 block text-xs font-semibold text-foreground">
                Duration
              </p>
              <div className="flex flex-wrap gap-1.5">
                {DURATION_OPTIONS.map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => setDurationMinutes(mins)}
                    className={`h-8 rounded-full px-3 text-xs font-semibold transition ${
                      durationMinutes === mins
                        ? "bg-primary text-primary-foreground shadow-xs"
                        : "border border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    {mins} min
                  </button>
                ))}
              </div>
            </div>

            {/* Live Schedule Preview */}
            <div className="flex items-center gap-2.5 rounded-xl border border-primary/20 bg-primary/5 px-3.5 py-2.5 text-xs">
              <Clock3 className="size-4 shrink-0 text-primary" />
              <div className="min-w-0">
                <p className="font-bold text-foreground">
                  {computedDateLabel} · {computedTimeLabel}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Duration: {durationMinutes} minutes
                </p>
              </div>
            </div>

            <div>
              <label
                htmlFor="inst-cls-url"
                className="mb-1.5 block text-xs font-semibold text-foreground"
              >
                Meeting URL
              </label>
              <Input
                id="inst-cls-url"
                type="url"
                value={meetingUrl}
                onChange={(e) => setMeetingUrl(e.target.value)}
                required
              />
            </div>

            <div>
              <label
                htmlFor="inst-cls-desc"
                className="mb-1.5 block text-xs font-semibold text-foreground"
              >
                Description
              </label>
              <Textarea
                id="inst-cls-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Agenda for this live workshop…"
              />
            </div>

            {error ? (
              <p className="rounded-xl border border-destructive-border bg-destructive-soft p-3 text-xs font-semibold text-destructive-text">
                {error}
              </p>
            ) : null}

            {notice ? (
              <p className="flex items-center gap-2 rounded-xl border border-success-border bg-success-soft p-3 text-xs font-semibold text-success-text">
                <CheckCircle2 className="size-4 shrink-0" />
                {notice}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={busy || data.courses.length === 0}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-primary text-xs font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:opacity-60"
            >
              {busy ? "Scheduling…" : "Publish Live Class"}
            </button>
          </form>
        </Card>

        <div className="space-y-4 lg:col-span-7">
          {classes.map((cls) => (
            <Card key={cls.id} className="p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge variant="secondary">{cls.courseTitle}</Badge>
                <StatusBadge status={cls.status} />
              </div>
              <h3 className="mt-2.5 text-base font-bold text-foreground">
                {cls.title}
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                {cls.description}
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                  <CalendarDays className="size-3.5 text-primary" />
                  {cls.dateLabel} · {cls.timeLabel}
                </span>
                <a
                  href={cls.meetingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline"
                >
                  <Video className="size-3.5" /> Host Link
                </a>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
