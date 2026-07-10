"use client";

import { formatDate, formatCurrency } from "@/lib/utils/format";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import type { Application } from "@/lib/types/application";
import { Mail, Phone, MapPin, Briefcase, FileText } from "lucide-react";

export function OverviewSection({ application }: { application: Application }) {
  const sections = [
    {
      label: "Job Details",
      icon: Briefcase,
      fields: [
        { label: "Company", value: application.company_name },
        { label: "Job Role", value: application.job_role },
        { label: "Source", value: application.source },
        { label: "Payroll Type", value: application.payroll_type },
      ],
    },
    {
      label: "Contact Information",
      icon: Mail,
      fields: [
        { label: "Recruiter Name", value: application.recruiter_name },
        { label: "Recruiter Email", value: application.recruiter_email, type: "email" },
        { label: "Recruiter Phone", value: application.recruiter_phone, type: "phone" },
        { label: "Recruiter Company", value: application.recruiter_company },
      ],
    },
    {
      label: "Financial Details",
      icon: FileText,
      fields: [
        { label: "Expected Salary", value: application.expected_salary, type: "currency" },
        { label: "Offered Salary", value: application.offered_salary, type: "currency" },
      ],
    },
  ];

  return (
    <div className="space-y-6">
      {sections.map((section) => {
        const Icon = section.icon;
        const visibleFields = section.fields.filter(f => f.value);

        if (visibleFields.length === 0) return null;

        return (
          <Card key={section.label}>
            <div className="border-b border-neutral-200 px-6 py-4">
              <div className="flex items-center gap-2">
                <Icon className="h-5 w-5 text-primary-600" />
                <h3 className="text-base font-semibold text-neutral-900">{section.label}</h3>
              </div>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                {visibleFields.map((field) => (
                  <div key={field.label}>
                    <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                      {field.label}
                    </p>
                    <p className="mt-2 text-sm text-neutral-900">
                      {field.type === "currency"
                        ? formatCurrency(field.value as number)
                        : field.type === "email"
                        ? (
                            <a
                              href={`mailto:${field.value}`}
                              className="text-primary-600 hover:text-primary-700"
                            >
                              {field.value}
                            </a>
                          )
                        : field.type === "phone"
                        ? (
                            <a
                              href={`tel:${field.value}`}
                              className="text-primary-600 hover:text-primary-700"
                            >
                              {field.value}
                            </a>
                          )
                        : field.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        );
      })}

      {application.recruiter_notes && (
        <Card>
          <div className="border-b border-neutral-200 px-6 py-4">
            <h3 className="text-base font-semibold text-neutral-900">Notes</h3>
          </div>
          <div className="p-6">
            <p className="whitespace-pre-wrap text-sm text-neutral-700">{application.recruiter_notes}</p>
          </div>
        </Card>
      )}
    </div>
  );
}
