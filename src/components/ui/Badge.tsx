"use client";

import * as React from "react";
import { cn } from "@/lib/utils/format";

interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?:
    | "default"
    | "primary"
    | "secondary"
    | "success"
    | "warning"
    | "danger"
    | "neutral";
  size?: "sm" | "md";
}

const variantClasses = {
  default: "bg-primary-100 text-primary-800 border-primary-200",
  primary: "bg-primary-100 text-primary-800 border-primary-200",
  secondary: "bg-secondary-100 text-secondary-800 border-secondary-200",
  success: "bg-success-100 text-success-800 border-success-200",
  warning: "bg-warning-100 text-warning-800 border-warning-200",
  danger: "bg-danger-100 text-danger-800 border-danger-200",
  neutral: "bg-neutral-100 text-neutral-800 border-neutral-200",
};

const sizeClasses = {
  sm: "px-2 py-1 text-xs",
  md: "px-2.5 py-1.5 text-sm",
};

const Badge = React.forwardRef<HTMLDivElement, BadgeProps>(
  ({ className, variant = "default", size = "sm", ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "inline-flex items-center gap-1 rounded-full border font-medium transition-subtle",
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      {...props}
    />
  )
);

Badge.displayName = "Badge";

export { Badge };

// Status badge for application statuses
interface StatusBadgeProps {
  status:
    | "Applied"
    | "Recruiter Screen"
    | "Interviewing"
    | "Offer"
    | "Rejected"
    | "On Hold"
    | "Withdrawn";
}

const statusColors: Record<StatusBadgeProps["status"], string> = {
  Applied: "bg-blue-100 text-blue-800 border-blue-200",
  "Recruiter Screen": "bg-amber-100 text-amber-800 border-amber-200",
  Interviewing: "bg-purple-100 text-purple-800 border-purple-200",
  Offer: "bg-success-100 text-success-800 border-success-200",
  Rejected: "bg-danger-100 text-danger-800 border-danger-200",
  "On Hold": "bg-neutral-100 text-neutral-800 border-neutral-200",
  Withdrawn: "bg-neutral-100 text-neutral-800 border-neutral-200",
};

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
        statusColors[status]
      )}
    >
      {status}
    </div>
  );
}
