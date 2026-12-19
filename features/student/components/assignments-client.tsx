"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Award,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock,
  Download,
  ExternalLink,
  FileText,
  FileUp,
  MessageSquareText,
  RefreshCw,
  UserRound,
  X,
} from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { API_BASE_URL, API_ENDPOINTS } from "@/lib/api/config";
import { studentService } from "@/lib/api/services";
import type { AssignmentStatus, StudentAssignmentItem } from "@/lib/api/types";

type FilterTab = "all" | AssignmentStatus;

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function AssignmentLifecycleSteps({ status }: { status: AssignmentStatus }) {
  const steps = [
    {
      key: "assigned",
      label: "Assigned",
      done: true,
      active: status === "Pending",
    },
    {
      key: "submitted",
      label: "File Submitted",
      done: status === "Submitted" || status === "Graded",
      active: status === "Submitted",
    },
    {
      key: "graded",
      label: "Graded & Published",
      done: status === "Graded",
      active: status === "Graded",
    },
  ];

  return (
    <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl bg-muted/45 px-3.5 py-2.5 text-[11px]">
      {steps.map((step, index) => (
        <div key={step.key} className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-semibold ${
              step.done && step.key === "graded"
                ? "bg-emerald-600 text-white"
                : step.done
                  ? "bg-primary/15 text-primary"
                  : "bg-card text-muted-foreground border border-border"
            }`}
          >
            {step.done ? (
              <CheckCircle2 className="size-3 shrink-0" />
            ) : (
              <Clock className="size-3 shrink-0" />
            )}
            {step.label}
          </span>
          {index < steps.length - 1 ? (
            <span className="text-muted-foreground/60">→</span>
          ) : null}
        </div>
      ))}
    </div>
  );
}

export function AssignmentsClient({
  initialAssignments,
}: {
  initialAssignments: StudentAssignmentItem[];
}) {
  const [assignments, setAssignments] =
    useState<StudentAssignmentItem[]>(initialAssignments);
  const [activeTab, setActiveTab] = useState<FilterTab>("all");
  const [selectedFiles, setSelectedFiles] = useState<
    Record<string, File | null>
  >({});
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [submittingId, setSubmittingId] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const refreshAssignments = useCallback(async (showSpinner = false) => {
    if (showSpinner) setRefreshing(true);
    try {
      const res = await studentService.getAssignments();
      setAssignments(res.data);
    } catch {
      // Preserve current list on transient error
    } finally {
      if (showSpinner) setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    refreshAssignments(false);
    const onFocus = () => {
      refreshAssignments(false);
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [refreshAssignments]);

  const stats = useMemo(() => {
    const pending = assignments.filter((a) => a.status === "Pending").length;
    const submitted = assignments.filter(
      (a) => a.status === "Submitted",
    ).length;
    const graded = assignments.filter((a) => a.status === "Graded").length;
    return { total: assignments.length, pending, submitted, graded };
  }, [assignments]);

  const filteredAssignments = useMemo(() => {
    if (activeTab === "all") return assignments;
    return assignments.filter((a) => a.status === activeTab);
  }, [assignments, activeTab]);

  function handleFilePick(assignmentId: string, file?: File) {
    setNotice(null);
    if (!file) return;
    if (file.size > MAX_UPLOAD_BYTES) {
      setNotice({
        type: "error",
        text: `"${file.name}" exceeds the 10 MB upload limit. Please select a smaller document.`,
      });
      return;
    }
    setSelectedFiles((prev) => ({ ...prev, [assignmentId]: file }));
  }

  async function handleSubmit(assignment: StudentAssignmentItem) {
    const file = selectedFiles[assignment.id];
    if (!file) {
      setNotice({
        type: "error",
        text: `Please choose a document before submitting "${assignment.title}".`,
      });
      return;
    }

    setSubmittingId(assignment.id);
    setNotice(null);
    try {
      const res = await studentService.submitAssignment({
        assignmentId: assignment.id,
        file,
        note: notes[assignment.id],
      });
      setAssignments((prev) =>
        prev.map((item) =>
          item.id === assignment.id ? res.data.assignment : item,
        ),
      );
      setSelectedFiles((prev) => ({ ...prev, [assignment.id]: null }));
      setNotes((prev) => ({ ...prev, [assignment.id]: "" }));
      if (fileInputRefs.current[assignment.id]) {
        fileInputRefs.current[assignment.id]!.value = "";
      }
      setNotice({
        type: "success",
        text: `Uploaded "${file.name}" for "${assignment.title}". Your instructor can now review and grade it.`,
      });
    } catch (err) {
      setNotice({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Unable to upload assignment file.",
      });
    } finally {
      setSubmittingId("");
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-primary">
            Practical Work
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Assignments
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            View assignments assigned to you, upload completed documents from
            your device, and check published grades &amp; feedback.
          </p>
        </div>
        <button
          type="button"
          onClick={() => refreshAssignments(true)}
          disabled={refreshing}
          className="inline-flex h-10 w-fit items-center gap-1.5 rounded-full border border-border bg-card px-4 text-xs font-semibold text-foreground transition hover:bg-muted disabled:opacity-60"
        >
          <RefreshCw
            className={`size-3.5 ${refreshing ? "animate-spin" : ""}`}
          />
          Refresh Status
        </button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Assigned"
          value={stats.total}
          hint="Tasks assigned to you"
          icon={<ClipboardList className="size-4" />}
        />
        <StatCard
          label="Pending Upload"
          value={stats.pending}
          hint="Ready for your document"
          icon={<Clock className="size-4" />}
        />
        <StatCard
          label="Submitted"
          value={stats.submitted}
          hint="Awaiting instructor grading"
          icon={<FileText className="size-4" />}
        />
        <StatCard
          label="Graded Results"
          value={stats.graded}
          hint="Marks & feedback published"
          icon={<Award className="size-4" />}
        />
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { key: "all", label: `All (${stats.total})` },
            { key: "Pending", label: `Pending (${stats.pending})` },
            { key: "Submitted", label: `Submitted (${stats.submitted})` },
            { key: "Graded", label: `Graded (${stats.graded})` },
          ] as Array<{ key: FilterTab; label: string }>
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`h-8 rounded-full px-4 text-xs font-semibold transition ${
              activeTab === tab.key
                ? "bg-primary text-primary-foreground shadow-xs"
                : "border border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {notice ? (
        <div
          className={`flex items-center justify-between gap-3 rounded-2xl border p-4 text-xs font-semibold ${
            notice.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
          role="status"
        >
          <span className="flex items-center gap-2">
            {notice.type === "success" ? (
              <CheckCircle2 className="size-4 shrink-0" />
            ) : (
              <AlertCircle className="size-4 shrink-0" />
            )}
            <span>{notice.text}</span>
          </span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="rounded-full p-1 opacity-70 hover:opacity-100"
            aria-label="Dismiss notice"
          >
            <X className="size-3.5" />
          </button>
        </div>
      ) : null}

      {filteredAssignments.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="size-6" />}
          title={
            activeTab === "all"
              ? "No assignments assigned yet"
              : `No ${activeTab.toLowerCase()} assignments`
          }
          description={
            activeTab === "all"
              ? "When your instructor creates and assigns an assignment to you, it will appear here automatically."
              : "Try switching tabs to inspect your other assigned work."
          }
        />
      ) : (
        <div className="space-y-4">
          {filteredAssignments.map((task) => {
            const pickedFile = selectedFiles[task.id];
            const previewUrl = task.submittedFileId
              ? `${API_BASE_URL}${API_ENDPOINTS.student.assignmentFile(task.submittedFileId, false)}`
              : null;
            const downloadUrl = task.submittedFileId
              ? `${API_BASE_URL}${API_ENDPOINTS.student.assignmentFile(task.submittedFileId, true)}`
              : null;
            const percentage =
              task.marksAwarded !== undefined && task.maxMarks > 0
                ? Math.round((task.marksAwarded / task.maxMarks) * 100)
                : null;

            return (
              <Card key={task.id} className="p-5 sm:p-6">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="secondary">{task.courseTitle}</Badge>
                      <StatusBadge status={task.status} />
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
                        <UserRound className="size-3" />
                        Assigned by {task.assignedBy}
                      </span>
                    </div>
                    <h2 className="mt-2.5 text-lg font-bold text-foreground">
                      {task.title}
                    </h2>
                  </div>
                  <div className="shrink-0 text-left text-xs text-muted-foreground sm:text-right">
                    <p className="inline-flex items-center gap-1 sm:justify-end">
                      <CalendarDays className="size-3.5 text-primary" />
                      Deadline:{" "}
                      <strong className="text-foreground">
                        {task.dueDate}
                      </strong>
                    </p>
                    <p className="mt-0.5">
                      Max marks:{" "}
                      <strong className="text-foreground">
                        {task.maxMarks}
                      </strong>
                    </p>
                  </div>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {task.instructions}
                </p>

                <AssignmentLifecycleSteps status={task.status} />

                {task.status === "Graded" ? (
                  <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50/75 p-4 sm:p-5">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                      <div className="flex items-center gap-2">
                        <span className="grid size-9 place-items-center rounded-xl bg-emerald-600 text-white">
                          <Award className="size-5" />
                        </span>
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                            Result Published
                          </p>
                          <p className="text-[11px] text-emerald-700">
                            Evaluated by {task.assignedBy}
                            {task.gradedAt ? ` · ${task.gradedAt}` : ""}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-emerald-700 px-4 py-1.5 text-sm font-bold text-white">
                          {task.marksAwarded} / {task.maxMarks}
                        </span>
                        {percentage !== null ? (
                          <span className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-emerald-800 ring-1 ring-emerald-200">
                            {percentage}%
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <div className="mt-3 rounded-xl bg-white/80 p-3.5 ring-1 ring-emerald-200/80">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-900">
                        <MessageSquareText className="size-3.5" /> Instructor
                        Feedback
                      </span>
                      <p className="mt-1 text-xs leading-relaxed text-emerald-950">
                        {task.instructorFeedback}
                      </p>
                    </div>

                    {task.submittedFileName ? (
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-emerald-900">
                        <span className="inline-flex items-center gap-1.5 font-medium">
                          <FileText className="size-3.5" />
                          Submitted file:{" "}
                          <strong className="font-mono">
                            {task.submittedFileName}
                          </strong>
                          {task.submittedAt ? ` (${task.submittedAt})` : ""}
                        </span>
                        {previewUrl && downloadUrl ? (
                          <span className="flex items-center gap-2">
                            <a
                              href={previewUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-semibold text-emerald-800 hover:underline"
                            >
                              <ExternalLink className="size-3" /> Preview
                            </a>
                            <a
                              href={downloadUrl}
                              download={task.submittedFileName}
                              className="inline-flex items-center gap-1 font-semibold text-emerald-800 hover:underline"
                            >
                              <Download className="size-3" /> Download
                            </a>
                          </span>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                ) : (
                  <div className="mt-5 space-y-3 rounded-2xl border border-border bg-muted/40 p-4">
                    {task.submittedFileName ? (
                      <div className="flex flex-col justify-between gap-3 rounded-xl border border-primary/20 bg-card p-3.5 sm:flex-row sm:items-center">
                        <div className="min-w-0">
                          <p className="flex items-center gap-1.5 text-xs font-bold text-primary">
                            <CheckCircle2 className="size-3.5 shrink-0" />
                            Submitted · Waiting for Instructor Review
                          </p>
                          <p className="mt-1 truncate font-mono text-xs text-foreground">
                            {task.submittedFileName}
                            {task.submittedFileSize
                              ? ` (${formatFileSize(task.submittedFileSize)})`
                              : ""}
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            Uploaded {task.submittedAt}
                            {task.submissionNote
                              ? ` · Note: "${task.submissionNote}"`
                              : ""}
                          </p>
                        </div>
                        {previewUrl && downloadUrl ? (
                          <div className="flex shrink-0 items-center gap-2">
                            <a
                              href={previewUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex h-8 items-center gap-1 rounded-full border border-border bg-card px-3 text-xs font-semibold text-foreground hover:bg-muted"
                            >
                              <ExternalLink className="size-3" /> Preview
                            </a>
                            <a
                              href={downloadUrl}
                              download={task.submittedFileName}
                              className="inline-flex h-8 items-center gap-1 rounded-full bg-primary/10 px-3 text-xs font-semibold text-primary hover:bg-primary/20"
                            >
                              <Download className="size-3" /> Download
                            </a>
                          </div>
                        ) : null}
                      </div>
                    ) : null}

                    <div className="grid gap-3 md:grid-cols-12">
                      <label className="flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-primary/50 bg-card px-4 py-2.5 text-xs font-semibold text-primary transition hover:bg-muted md:col-span-5">
                        <FileUp className="size-4 shrink-0" />
                        <span className="truncate">
                          {pickedFile
                            ? `${pickedFile.name} (${formatFileSize(pickedFile.size)})`
                            : task.status === "Submitted"
                              ? "Pick new file to replace (PDF/DOCX)"
                              : "Choose PDF, DOCX, PPT, Image or TXT"}
                        </span>
                        <input
                          ref={(el) => {
                            fileInputRefs.current[task.id] = el;
                          }}
                          type="file"
                          accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.csv,.zip,.png,.jpg,.jpeg"
                          className="sr-only"
                          onChange={(e) =>
                            handleFilePick(task.id, e.target.files?.[0])
                          }
                        />
                      </label>

                      <Input
                        value={notes[task.id] ?? ""}
                        onChange={(e) =>
                          setNotes((prev) => ({
                            ...prev,
                            [task.id]: e.target.value,
                          }))
                        }
                        placeholder="Optional note for instructor…"
                        className="h-10 bg-card md:col-span-4"
                      />

                      <button
                        type="button"
                        disabled={submittingId === task.id}
                        onClick={() => handleSubmit(task)}
                        className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:opacity-60 md:col-span-3"
                      >
                        {submittingId === task.id
                          ? "Uploading…"
                          : task.status === "Submitted"
                            ? "Resubmit File"
                            : "Submit Assignment"}
                        <ArrowRight className="size-3.5" />
                      </button>
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      Max file size: 10 MB. Your uploaded file is shared
                      directly with your instructor for preview and grading.
                    </p>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
