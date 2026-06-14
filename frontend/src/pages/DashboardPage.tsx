import React from "react";
import { useQuery } from "@tanstack/react-query";
import { getDashboardSummary, getSnapshotHistory } from "@/api/dashboard";
import NetWorthCard from "@/components/dashboard/NetWorthCard";
import AllocationPieChart from "@/components/dashboard/AllocationPieChart";
import NetWorthLineChart from "@/components/dashboard/NetWorthLineChart";
import SnapshotButton from "@/components/dashboard/SnapshotButton";
import ExportButton from "@/components/dashboard/ExportButton";

export function DashboardPage() {
  const summaryQ = useQuery({ queryKey: ["dashboard", "summary"], queryFn: getDashboardSummary });
  const historyQ = useQuery({ queryKey: ["dashboard", "history"], queryFn: getSnapshotHistory });

  return (
    <div className="container mx-auto p-4">
      <div className="mb-6 grid gap-4 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <h1 className="text-3xl font-semibold">Dashboard</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Portfolio snapshot, allocation and trend analytics driven by live backend asset values.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <ExportButton />
          <SnapshotButton />
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.8fr_1fr]">
        <div className="grid gap-6">
          <div>
            {summaryQ.data ? (
              <NetWorthCard summary={summaryQ.data} />
            ) : summaryQ.isLoading ? (
              <div className="rounded-3xl border border-border p-6 text-center text-sm text-muted-foreground">
                Loading summary...
              </div>
            ) : (
              <div className="rounded-3xl border border-destructive/20 bg-destructive/5 p-6 text-center text-sm text-destructive">
                Failed to load summary.
              </div>
            )}
          </div>

          <div>
            {historyQ.data ? (
              <NetWorthLineChart data={historyQ.data} />
            ) : historyQ.isLoading ? (
              <div className="rounded-3xl border border-border p-6 text-center text-sm text-muted-foreground">
                Loading history...
              </div>
            ) : (
              <div className="rounded-3xl border border-destructive/20 bg-destructive/5 p-6 text-center text-sm text-destructive">
                Failed to load history.
              </div>
            )}
          </div>
        </div>

        <div>
          {summaryQ.data ? (
            <AllocationPieChart data={summaryQ.data.by_type} />
          ) : (
            <div className="rounded-3xl border border-border p-6 text-center text-sm text-muted-foreground">
              Allocation will appear once the summary loads.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
