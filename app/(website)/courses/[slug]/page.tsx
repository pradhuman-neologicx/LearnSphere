import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { CourseDetailClient } from "@/features/website/components/course-detail-client";
import type { InstructorSummary } from "@/lib/api/types";
import { instructorsSeed } from "@/lib/mock/seeds/courses";
import { getMockDb } from "@/lib/mock/store";

export const dynamic = "force-dynamic";

export default async function WebsiteCourseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const db = getMockDb();
  const course = db.courses.find((c) => c.slug === slug);
  if (!course) notFound();

  const masterInstructor = db.masters.find(
    (m) => m.kind === "instructor" && m.id === course.instructorId,
  );
  const fallbackInstructor =
    instructorsSeed.find((i) => i.id === course.instructorId) ?? null;
  const instructor: InstructorSummary | null = masterInstructor
    ? {
        id: masterInstructor.id,
        name: masterInstructor.name,
        title: masterInstructor.subtitle || "Course Instructor",
        bio:
          masterInstructor.bio ||
          fallbackInstructor?.bio ||
          "Experienced educator focused on practical workflows and real-world project outcomes.",
        avatarInitials: masterInstructor.name
          .split(" ")
          .map((p) => p[0])
          .join("")
          .slice(0, 2)
          .toUpperCase(),
        studentsCount: fallbackInstructor?.studentsCount ?? course.students,
        coursesCount: db.courses.filter(
          (c) => c.instructorId === masterInstructor.id,
        ).length,
      }
    : fallbackInstructor;

  const cookieStore = await cookies();
  const isStudentLoggedIn = cookieStore.get("ls_role")?.value === "student";
  const isEnrolled =
    isStudentLoggedIn && db.enrollments.some((e) => e.courseId === course.id);

  return (
    <CourseDetailClient
      course={course}
      instructor={instructor}
      isStudentLoggedIn={isStudentLoggedIn}
      initialEnrolled={isEnrolled}
    />
  );
}
