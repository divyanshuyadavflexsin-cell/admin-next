"use client";

import { useQuery } from "@tanstack/react-query";
import { useSessionStore, usePermission } from "@/core/auth";
import { PageTitle } from "@/shared/layout/PageTitle";
import { DASHBOARD_KEY, fetchDashboard } from "./api";
import { ComparisonCard } from "./comparison/ComparisonCard";
import { EarningsCard } from "./EarningsCard";
import { SalesChartCard } from "./SalesChartCard";
import { StatTiles } from "./StatTiles";
import { WelcomeCard } from "./WelcomeCard";

/** The first screen (Angular `default` dashboard): who is signed in, the totals and the sales chart. */
export function DashboardPage() {
  const allowed = usePermission("Dashboard", "VIEW");
  const type = useSessionStore((s) => s.user?.user_type);
  const summary = useQuery({
    queryKey: [DASHBOARD_KEY, "summary"],
    queryFn: ({ signal }) => fetchDashboard(signal),
    enabled: allowed,
  });

  return (
    <>
      <PageTitle
        title="Dashboard"
        hideBack
        breadcrumbs={[{ label: "Welcome to Dashboard", active: true }]}
      />
      {summary.isError && (
        <p role="alert" className="mb-4 text-danger">
          {summary.error.message}
        </p>
      )}
      <div className="grid gap-4 xl:grid-cols-[1fr_3fr]">
        <div className="space-y-4">
          <WelcomeCard />
          {allowed && <EarningsCard summary={summary.data} />}
        </div>
        {allowed && (
          <div className="min-w-0 space-y-4">
            <StatTiles summary={summary.data} isAdmin={type === "admin" || type === "sub_admin"} />
            <SalesChartCard />
          </div>
        )}
      </div>
      {allowed && (
        <div className="mt-4">
          <ComparisonCard />
        </div>
      )}
    </>
  );
}
