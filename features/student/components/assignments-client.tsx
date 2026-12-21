"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Award,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileText,
  RefreshCw,
  X,
} from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { PortalPageHeader } from "@/components/shared/portal-page-header";
import { StatCard } from "@/components/shared/stat-card";
import { StudentAssignmentCard } from "@/features/student/components/student-assignment-card";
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
                ? "bg-success text-white"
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
      setRefreshing(false);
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
      <PortalPageHeader
        eyebrow="Practical Work"
        title="Assignments"
        description="View assignments assigned to you, upload completed documents from your device, and check published grades & feedback."
        refreshing={refreshing}
        onRefresh={() => refreshAssignments(true)}
      />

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
              ? "border-success-border bg-success-soft text-success-text"
              : "border-destructive-border bg-destructive-soft text-destructive-text"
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
          {filteredAssignments.map((task) => (
            <StudentAssignmentCard
              key={task.id}
              task={task}
              pickedFile={selectedFiles[task.id]}
              note={notes[task.id] ?? ""}
              submitting={submittingId === task.id}
              lifecycle={<AssignmentLifecycleSteps status={task.status} />}
              onFileInputRef={(el) => {
                fileInputRefs.current[task.id] = el;
              }}
              onFilePick={(file) => handleFilePick(task.id, file)}
              onNoteChange={(value) =>
                setNotes((prev) => ({
                  ...prev,
                  [task.id]: value,
                }))
              }
              onSubmit={() => handleSubmit(task)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
