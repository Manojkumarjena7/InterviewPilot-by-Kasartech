"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/format";
import { AppLogo } from "@/components/layout/AppLogo";
import {
  LayoutDashboard,
  Briefcase,
  FileText,
  Settings,
  LogOut,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/Button";

interface SidebarProps {
  userEmail: string | null;
  onSignOut: () => void;
  isSigningOut: boolean;
}

const navigationItems = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Applications",
    href: "/applications",
    icon: Briefcase,
  },
];

const secondaryItems = [
  {
    label: "Documentation",
    href: "#",
    icon: FileText,
  },
  {
    label: "Settings",
    href: "#",
    icon: Settings,
  },
];

export function Sidebar({ userEmail, onSignOut, isSigningOut }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-neutral-200 bg-white sm:block">
      {/* Logo */}
      <div className="border-b border-neutral-200 px-6 py-6">
        <Link href="/dashboard">
          <AppLogo />
        </Link>
      </div>

      {/* Navigation */}
      <nav className="space-y-1 px-3 py-6">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-subtle",
                isActive
                  ? "bg-primary-50 text-primary-700"
                  : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900"
              )}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
              {isActive && <ChevronRight className="ml-auto h-4 w-4" />}
            </Link>
          );
        })}
      </nav>

      {/* Secondary Navigation */}
      <nav className="border-t border-neutral-200 px-3 py-6">
        <div className="mb-4 text-xs font-semibold uppercase tracking-wide text-neutral-500">
          Resources
        </div>
        {secondaryItems.map((item) => {
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-neutral-600 transition-subtle hover:bg-neutral-100 hover:text-neutral-900"
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* User Footer */}
      <div className="absolute inset-x-0 bottom-0 border-t border-neutral-200 bg-white p-4">
        <div className="mb-3 truncate text-xs text-neutral-500">{userEmail}</div>
        <Button
          onClick={onSignOut}
          disabled={isSigningOut}
          variant="outline"
          size="sm"
          fullWidth
          className="justify-center gap-2"
        >
          <LogOut className="h-4 w-4" />
          {isSigningOut ? "Signing out..." : "Sign out"}
        </Button>
      </div>
    </aside>
  );
}
