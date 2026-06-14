import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { AssetTypeSummary } from "@/types";
import { formatINR } from "@/lib/utils";
import {
  PieChart,
  Pie,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

const TYPE_COLORS: Record<string, string> = {
  EQUITY: "#10b981",
  DEBT: "#3b82f6",
  GOLD: "#f59e0b",
  CASH: "#6b7280",
  REAL_ESTATE: "#8b5cf6",
};

const RADIAN = Math.PI / 180;

const renderCustomizedLabel = ({
  cx,
  cy,
  midAngle,
  outerRadius,
  percent,
}: any) => {
  if (percent < 0.04) {
    return null;
  }

  const labelRadius = outerRadius + 28;
  const x = cx + labelRadius * Math.cos(-midAngle * RADIAN);
  const y = cy + labelRadius * Math.sin(-midAngle * RADIAN);

  return (
    <text x={x} y={y} fill="#f8fafc" stroke="#0f172a" strokeWidth={0.5} textAnchor={x > cx ? "start" : "end"} dominantBaseline="central" fontSize={12} fontWeight={700}>
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

export function AllocationPieChart({ data, className }: { data: AssetTypeSummary[]; className?: string }) {
  const safeData = Array.isArray(data) ? data : [];
  const chartData = [...safeData]
    .sort((a, b) => b.allocation_pct - a.allocation_pct)
    .map((d) => ({ name: d.type, value: d.current_value, pct: d.allocation_pct }));

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Allocation</CardTitle>
      </CardHeader>
      <CardContent>
        <div style={{ width: "100%", height: 420 }}>
          <ResponsiveContainer>
            <PieChart margin={{ top: 10, right: 40, bottom: 10, left: 10 }}>
              <Pie
                dataKey="value"
                data={chartData}
                innerRadius={70}
                outerRadius={130}
                minAngle={6}
                paddingAngle={4}
                startAngle={90}
                endAngle={-270}
                label={renderCustomizedLabel}
                labelLine={{ stroke: "rgba(248, 250, 252, 0.7)", strokeWidth: 1 }}
                isAnimationActive
                animationDuration={900}
                cornerRadius={12}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={TYPE_COLORS[entry.name] || "#c7c7c7"} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "rgb(15 23 42)",
                  border: "1px solid rgba(148, 163, 184, 0.2)",
                  borderRadius: 16,
                  color: "#f8fafc",
                  fontSize: 12,
                  boxShadow: "0 20px 40px rgba(15, 23, 42, 0.18)",
                }}
                labelStyle={{ color: "#94a3b8", fontSize: 11 }}
                itemStyle={{ color: "#f8fafc" }}
                cursor={false}
                formatter={(value: any) => formatINR(value)}
              />
              <Legend verticalAlign="bottom" height={44} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

export default AllocationPieChart;
