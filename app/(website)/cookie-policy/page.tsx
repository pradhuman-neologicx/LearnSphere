import type { Metadata } from "next";
import {
  LegalPage,
  type LegalSection,
} from "@/features/website/components/legal-page";

export const metadata: Metadata = {
  title: "Cookie Policy — LearnSphere",
  description:
    "Understand how LearnSphere uses cookies and similar technologies to keep the platform reliable, secure, and personalized.",
};

const SECTIONS: LegalSection[] = [
  {
    id: "what-are-cookies",
    title: "What Are Cookies?",
    paragraphs: [
      "Cookies are small text files stored on your browser or device when you visit a website. They help websites remember your preferences, keep you signed in securely, and understand how pages are used.",
    ],
  },
  {
    id: "types-of-cookies",
    title: "Types of Cookies We Use",
    paragraphs: [
      "LearnSphere uses a focused set of cookies designed to deliver a smooth and dependable learning experience.",
    ],
    bullets: [
      "Essential cookies: Required for core functionality such as session authentication, navigation security, and form submission protection.",
      "Preference cookies: Remember your chosen filters, display preferences, and learning workspace settings.",
      "Performance & analytics cookies: Help us understand aggregate traffic patterns and page performance so we can improve usability.",
    ],
  },
  {
    id: "third-party-technologies",
    title: "Third-Party Technologies",
    paragraphs: [
      "We may use trusted third-party tools—such as lightweight privacy-friendly analytics—that set cookies or read aggregated telemetry to measure site reliability. We do not use intrusive third-party advertising trackers.",
    ],
  },
  {
    id: "managing-cookies",
    title: "Managing Your Cookie Preferences",
    paragraphs: [
      "Most web browsers allow you to view, manage, or delete cookies through their privacy settings. Please note that disabling essential cookies may prevent certain features—such as signing in or saving course progress—from working properly.",
    ],
  },
  {
    id: "updates",
    title: "Updates to This Cookie Policy",
    paragraphs: [
      "We may update this Cookie Policy whenever our technology stack or legal requirements change. Any revisions will appear on this page with an updated effective date.",
      "If you have questions about how LearnSphere uses cookies, please contact us at hello@learnsphere.edu.",
    ],
  },
];

export default function CookiePolicyPage() {
  return (
    <LegalPage
      badge="Legal · Cookies"
      title="Cookie Policy"
      description="Learn how cookies and similar browser technologies help LearnSphere operate reliably and remember your preferences."
      lastUpdated="December 2026"
      sections={SECTIONS}
    />
  );
}
