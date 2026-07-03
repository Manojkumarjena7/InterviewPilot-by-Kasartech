import type { Application } from "@/lib/types/application";
import { Card } from "@/components/ui/Card";

interface Stats {
  total: number;
  active: number;
  rejected: number;
  offers: number;
}

export function computeStats(applications: Application[]): Stats {
  let active = 0;
  let rejected = 0;
  let offers = 0;

  // "Active" = still in progress. Rejected/Offer are terminal outcomes and
  // are counted in their own cards. Withdrawn is also terminal (the user
  // pulled out) so it is excluded from "Active" — it still counts toward
  // "Total Applications" only.
  for (const app of applications) {
    if (app.current_status === "Rejected") rejected += 1;
    else if (app.current_status === "Offer") offers += 1;
    else if (app.current_status !== "Withdrawn") active += 1;
  }

  return { total: applications.length, active, rejected, offers };
}

export function ApplicationStats({ applications }: { applications: Application[] }) {
  const stats = computeStats(applications);

  const cards: Array<{ label: string; value: number }> = [
    { label: "Total Applications", value: stats.total },
    { label: "Active Applications", value: stats.active },
    { label: "Rejected", value: stats.rejected },
    { label: "Offers", value: stats.offers },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      {cards.map((c) => (
        <Card key={c.label} className="text-center">
          <p className="text-2xl font-semibold text-gray-900">{c.value}</p>
          <p className="mt-1 text-xs font-medium uppercase tracking-wide text-gray-500">
            {c.label}
          </p>
        </Card>
      ))}
    </div>
  );
}
