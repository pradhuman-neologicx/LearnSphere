"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu, Sparkles, X } from "lucide-react";
import { BrandLogo } from "@/components/shared/brand-logo";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { label: 'Courses', href: '/courses' },
  { label: 'Features', href: '/features' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
];

export function WebsiteShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border/80 bg-card/90 backdrop-blur-md">
        <div className="container mx-auto flex h-18 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <BrandLogo href="/" size="md" />

          <nav
            className="hidden items-center gap-7 lg:flex"
            aria-label="Primary navigation"
          >
            {NAV_LINKS.map((item) => {
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "text-sm font-semibold transition-colors hover:text-primary",
                    active ? "text-primary" : "text-muted-foreground",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            <Link
              href="/login"
              className="rounded-full px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
            >
              Log in
            </Link>
            <Link
              href="/student/dashboard"
              className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-xs transition-transform hover:-translate-y-0.5"
            >
              Student Portal <ArrowRight className="size-4" />
            </Link>
          </div>

          <button
            type="button"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="grid size-10 place-items-center rounded-xl border border-border bg-card text-foreground lg:hidden"
          >
            {mobileOpen ? (
              <X className="size-5" />
            ) : (
              <Menu className="size-5" />
            )}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen ? (
          <div className="border-t border-border bg-card px-4 py-5 lg:hidden">
            <div className="container mx-auto flex flex-col gap-2 px-0">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors",
                    pathname === item.href
                      ? "bg-muted text-primary"
                      : "text-foreground hover:bg-muted",
                  )}
                >
                  {item.label}
                </Link>
              ))}
              <div className="mt-3 grid grid-cols-2 gap-2.5 border-t border-border pt-4">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-10 items-center justify-center rounded-full border border-border text-sm font-semibold text-foreground"
                >
                  Log in
                </Link>
                <Link
                  href="/student/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-primary text-sm font-semibold text-primary-foreground"
                >
                  Student Demo <ArrowRight className="size-3.5" />
                </Link>
              </div>
            </div>
          </div>
        ) : null}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-border bg-card py-12">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-3">
              <BrandLogo href="/" size="sm" />
              <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
                A modern, AI-ready Learning Management System built for clarity,
                measurable progress, and engaging cohort learning.
              </p>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs font-semibold text-primary">
                <Sparkles className="size-3.5 text-accent" /> Built for
                Institutions & Learners
              </span>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">
                Public Website
              </h4>
              <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
                <li>
                  <Link href="/courses" className="hover:text-primary">
                    Explore Courses
                  </Link>
                </li>
                <li>
                  <Link href="/features" className="hover:text-primary">
                    Platform Features
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="hover:text-primary">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-primary">
                    Request a Demo
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">
                Application Portals
              </h4>
              <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
                <li>
                  <Link
                    href="/student/dashboard"
                    className="hover:text-primary"
                  >
                    Student Web App
                  </Link>
                </li>
                <li>
                  <Link href="/instructor" className="hover:text-primary">
                    Instructor Portal
                  </Link>
                </li>
                <li>
                  <Link href="/admin" className="hover:text-primary">
                    Admin Console
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">
                Account Access
              </h4>
              <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
                <li>
                  <Link href="/login" className="hover:text-primary">
                    Student Login
                  </Link>
                </li>
                <li>
                  <Link href="/register" className="hover:text-primary">
                    Create Account
                  </Link>
                </li>
                <li>
                  <Link
                    href="/forgot-password"
                    className="hover:text-primary"
                  >
                    Forgot Password
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center">
            <p>
              © 2026 LearnSphere LMS. Product Demonstration & Scalable
              Architecture.
            </p>
            <p>LearnSphere · Public Website &amp; Role Portals</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
