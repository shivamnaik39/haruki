import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DashboardSummary, AssetTypeSummary } from "@/types";

function formatCurrency(v: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(v);
}

const TYPE_COLORS: Record<string, string> = {
  EQUITY: "#10b981",
  DEBT: "#3b82f6",
  GOLD: "#f59e0b",
  CASH: "#6b7280",
  REAL_ESTATE: "#8b5cf6",
};

export function NetWorthCard({ summary }: { summary: DashboardSummary }) {
  const { total_current_value, by_type } = summary;
  const sortedByType = [...by_type].sort((a, b) => b.allocation_pct - a.allocation_pct);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Net Worth</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-baseline justify-between">
          <div className="text-3xl font-semibold">{formatCurrency(total_current_value)}</div>
          <div className="text-sm text-muted-foreground">Total current value</div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2">
          {sortedByType.map((t: AssetTypeSummary, index) => (
            <div key={t.type} className={`grid grid-cols-[1fr_auto] items-center gap-4 rounded-3xl px-3 py-3 ${index < sortedByType.length - 1 ? "border-b border-border/10" : ""}`}>
              <div className="flex items-center gap-3">
                <span style={{ width: 10, height: 10, backgroundColor: TYPE_COLORS[t.type], borderRadius: 999 }} />
                <div className="text-sm font-medium">{String(t.type).replace(/_/g, " ")}</div>
              </div>
              <div className="flex items-end gap-3 text-right">
                <div className="text-sm font-semibold">{formatCurrency(t.current_value)}</div>
                <Badge variant="secondary">{t.allocation_pct.toFixed(1)}%</Badge>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export default NetWorthCard;
