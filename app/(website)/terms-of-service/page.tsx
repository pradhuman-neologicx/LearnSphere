import type { Metadata } from "next";
import {
  LegalPage,
  type LegalSection,
} from "@/features/website/components/legal-page";

export const metadata: Metadata = {
  title: "Terms of Service — LearnSphere",
  description:
    "Review the terms and conditions governing access to and use of the LearnSphere website and learning platform.",
};

const SECTIONS: LegalSection[] = [
  {
    id: "acceptance",
    title: "Acceptance of Terms",
    paragraphs: [
      "By accessing or using LearnSphere, including our public website, course catalog, and learning services, you agree to be bound by these Terms of Service and our Privacy Policy.",
      "If you are using LearnSphere on behalf of an institution or organization, you represent that you have the authority to accept these terms on its behalf.",
    ],
  },
  {
    id: "accounts-and-eligibility",
    title: "Accounts & Responsibilities",
    paragraphs: [
      "To access enrolled courses and progress tracking, you may be required to register an account with accurate and current information.",
    ],
    bullets: [
      "You are responsible for safeguarding your login credentials and all activity under your account.",
      "You must notify us promptly if you suspect unauthorized access or a security breach.",
      "Accounts may not be shared, transferred, or used to impersonate another individual or organization.",
    ],
  },
  {
    id: "acceptable-use",
    title: "Acceptable Use",
    paragraphs: [
      "LearnSphere is built to foster respectful, productive education. When using the platform, you agree not to engage in harmful or disruptive behavior.",
    ],
    bullets: [
      "Do not upload malicious code, attempt unauthorized access, or disrupt platform availability.",
      "Do not copy, redistribute, or resell course videos, notes, assessments, or materials without permission.",
      "Do not post unlawful, harassing, misleading, or infringing content in assignments or discussions.",
    ],
  },
  {
    id: "intellectual-property",
    title: "Intellectual Property",
    paragraphs: [
      "All platform software, branding, interface design, and LearnSphere-authored content are protected by copyright and intellectual property laws.",
      "Enrolling in a course grants you a limited, non-exclusive, non-transferable license to access the materials solely for personal, non-commercial learning unless otherwise agreed in writing.",
    ],
  },
  {
    id: "courses-and-certificates",
    title: "Courses, Payments & Certificates",
    paragraphs: [
      "Course availability, schedules, and pricing may be updated over time. Paid enrollments are billed transparently at checkout according to the listed fee.",
      "Certificates of completion are issued when learners satisfy the published course requirements, including required lessons and assessments.",
    ],
  },
  {
    id: "limitation-of-liability",
    title: "Disclaimers & Limitation of Liability",
    paragraphs: [
      "LearnSphere provides its services on an \"as is\" and \"as available\" basis without warranties of uninterrupted availability. To the maximum extent permitted by law, LearnSphere is not liable for indirect, incidental, or consequential damages arising from your use of the platform.",
    ],
  },
  {
    id: "changes-and-contact",
    title: "Changes to Terms",
    paragraphs: [
      "We may revise these Terms of Service as our platform evolves. Continued use of LearnSphere after updates take effect constitutes acceptance of the revised terms.",
      "Questions regarding these terms may be sent to hello@learnsphere.edu.",
    ],
  },
];

export default function TermsOfServicePage() {
  return (
    <LegalPage
      badge="Legal · Terms"
      title="Terms of Service"
      description="Clear guidelines for learners, educators, and institutions using the LearnSphere platform and course catalog."
      lastUpdated="December 2026"
      sections={SECTIONS}
    />
  );
}
