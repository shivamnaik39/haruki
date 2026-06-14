import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DashboardSummary, AssetTypeSummary } from "@/types";
import { formatINR } from "@/lib/utils";
import { TrendingUp, Landmark, Coins, Wallet, Building2 } from "lucide-react";

const TYPE_ICONS: Record<string, any> = {
  EQUITY: TrendingUp,
  DEBT: Landmark,
  GOLD: Coins,
  CASH: Wallet,
  REAL_ESTATE: Building2,
};

const TYPE_COLORS: Record<string, string> = {
  EQUITY: "#6366f1",
  DEBT: "#3b82f6",
  GOLD: "#f59e0b",
  CASH: "#6b7280",
  REAL_ESTATE: "#8b5cf6",
};

export function NetWorthCard({ summary, className }: { summary: DashboardSummary; className?: string }) {
  if (!summary) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>Net Worth</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-sm text-muted-foreground">No summary available.</div>
        </CardContent>
      </Card>
    );
  }

  const { total_current_value, by_type } = summary;
  const sortedByType = Array.isArray(by_type) ? [...by_type].sort((a, b) => b.allocation_pct - a.allocation_pct) : [];

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Net Worth</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col" style={{ height: "calc(100% - 60px)" }}>
        <div className="flex items-baseline justify-between">
          <div className="text-3xl font-semibold">{formatINR(total_current_value)}</div>
          <div className="text-sm text-muted-foreground">Total current value</div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2">
          {sortedByType.map((t: AssetTypeSummary, index) => (
            <div key={t.type} className={`grid grid-cols-[auto_1fr_auto] items-center gap-4 rounded-3xl px-3 py-3 ${index < sortedByType.length - 1 ? "border-b border-border/10" : ""}`}>
              <div className="flex items-center gap-3">
                {(() => {
                  const Icon = TYPE_ICONS[t.type];
                  return Icon ? <Icon className="h-4 w-4" style={{ color: TYPE_COLORS[t.type] }} /> : <span style={{ width: 10, height: 10, backgroundColor: TYPE_COLORS[t.type], borderRadius: 999 }} />;
                })()}
                <div className="text-sm font-medium">{String(t.type).replace(/_/g, " ")}</div>
              </div>
              <div className="flex items-center px-2" aria-hidden>
                <div className="flex-1 border-b border-dotted border-muted-foreground/40" />
              </div>
              <div className="flex items-end gap-3 text-right">
                <div className="text-sm font-semibold">{formatINR(t.current_value)}</div>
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
