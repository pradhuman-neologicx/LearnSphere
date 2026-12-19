"use client";

import type { ReactNode } from "react";
import {
  Award,
  BookOpen,
  Building2,
  CalendarDays,
  ClipboardCheck,
  FileCheck2,
  LayoutDashboard,
  Settings,
  SlidersHorizontal,
  Users,
} from "lucide-react";
import {
  PortalShell,
  type PortalNavItem,
} from "@/components/shared/portal-shell";
import type { AdminSessionContext } from "@/lib/api/types";

export function AdminPortalShell({
  adminContext,
  children,
}: {
  adminContext: AdminSessionContext;
  children: ReactNode;
}) {
  const { isSuperAdmin, roleLabel, user, institutionName } = adminContext;

  const navItems: PortalNavItem[] = [
    { label: "Overview", href: "/admin", icon: <LayoutDashboard /> },
    { label: "Users & Roles", href: "/admin/users", icon: <Users /> },
    { label: "Courses", href: "/admin/courses", icon: <BookOpen /> },
    { label: "Online Classes", href: "/admin/classes", icon: <CalendarDays /> },
    {
      label: "Assignments",
      href: "/admin/assignments",
      icon: <ClipboardCheck />,
    },
    { label: "Assessments", href: "/admin/assessments", icon: <FileCheck2 /> },
    { label: "Certificates", href: "/admin/certificates", icon: <Award /> },
    ...(isSuperAdmin
      ? [
          {
            label: "Configuration",
            href: "/admin/configuration",
            icon: <SlidersHorizontal />,
          },
          {
            label: "Institutions",
            href: "/admin/institutions",
            icon: <Building2 />,
          },
          {
            label: "Settings & API",
            href: "/admin/settings",
            icon: <Settings />,
          },
        ]
      : []),
  ];

  return (
    <PortalShell
      portalLabel={roleLabel}
      portalHref="/admin"
      navItems={navItems}
      user={{
        name: user.name,
        subtitle: isSuperAdmin
          ? "Super Admin · Full Access"
          : (institutionName ?? "Institution Admin"),
        initials: user.initials,
      }}
    >
      {children}
    </PortalShell>
  );
}
