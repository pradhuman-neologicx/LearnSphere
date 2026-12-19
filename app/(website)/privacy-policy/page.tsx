import type { Metadata } from "next";
import {
  LegalPage,
  type LegalSection,
} from "@/features/website/components/legal-page";

export const metadata: Metadata = {
  title: "Privacy Policy — LearnSphere",
  description:
    "Learn how LearnSphere collects, uses, stores, and protects your personal information across our learning platform.",
};

const SECTIONS: LegalSection[] = [
  {
    id: "information-we-collect",
    title: "Information We Collect",
    paragraphs: [
      "When you browse LearnSphere, create an account, enroll in a course, or submit an enquiry, we collect information needed to deliver and improve our learning experience.",
    ],
    bullets: [
      "Account details such as your name, email address, password hash, and profile preferences.",
      "Course activity including enrollments, lesson progress, quiz attempts, submitted assignments, and issued certificates.",
      "Enquiry and communication data submitted through our contact forms or email support channels.",
      "Basic technical and usage data such as browser type, device category, IP address, and pages visited.",
    ],
  },
  {
    id: "how-we-use-information",
    title: "How We Use Your Information",
    paragraphs: [
      "We process personal information solely for legitimate educational, operational, and security purposes.",
    ],
    bullets: [
      "To create and maintain your LearnSphere account and authenticate access.",
      "To track learning progress, grade assessments, schedule live cohorts, and issue verified certificates.",
      "To respond to demo requests, institutional enquiries, and learner support messages.",
      "To monitor platform reliability, prevent abuse, and improve course discovery and accessibility.",
    ],
  },
  {
    id: "data-sharing",
    title: "Information Sharing & Disclosure",
    paragraphs: [
      "LearnSphere does not sell your personal information. We only share data when required to operate the platform or comply with applicable law.",
    ],
    bullets: [
      "Instructors and institutional administrators can access relevant enrollment and progress details for courses they manage.",
      "Trusted infrastructure providers (hosting, email delivery, and analytics) process data under strict confidentiality obligations.",
      "Legal authorities if disclosure is required to comply with valid legal obligations or protect platform safety.",
    ],
  },
  {
    id: "security-and-retention",
    title: "Data Security & Retention",
    paragraphs: [
      "We apply industry-standard administrative, technical, and organizational safeguards to protect your data against unauthorized access, loss, or alteration.",
      "Account and academic records are retained while your account remains active or as required by institutional record-keeping policies. You may request deletion of eligible personal data at any time.",
    ],
  },
  {
    id: "your-rights",
    title: "Your Privacy Rights",
    paragraphs: [
      "Depending on your jurisdiction, you may have the right to access, correct, export, or delete personal information held about you, as well as object to or restrict certain processing activities.",
      "To exercise any of these rights, contact us at hello@learnsphere.edu and our team will respond promptly.",
    ],
  },
  {
    id: "policy-updates",
    title: "Updates to This Policy",
    paragraphs: [
      "We may update this Privacy Policy periodically to reflect platform improvements or regulatory changes. The updated version will always be published on this page with its latest revision date.",
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      badge="Legal · Privacy"
      title="Privacy Policy"
      description="Your trust matters to us. This policy explains what information LearnSphere collects, how we use it, and the choices you have over your data."
      lastUpdated="December 2026"
      sections={SECTIONS}
    />
  );
}
