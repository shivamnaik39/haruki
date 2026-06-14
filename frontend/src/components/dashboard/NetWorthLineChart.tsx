import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { NetWorthSnapshot } from "@/types";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { formatINR } from "@/lib/utils";

export function NetWorthLineChart({ data }: { data: NetWorthSnapshot[] }) {
  if (!data || data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Net Worth Over Time</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-sm text-muted-foreground">No snapshots yet. Click Snapshot to create one.</div>
        </CardContent>
      </Card>
    );
  }

  const chartData = (data || []).map((d) => ({ date: new Date(d.date).toLocaleDateString(), value: d.total_value }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Net Worth Over Time</CardTitle>
      </CardHeader>
      <CardContent>
        <div style={{ width: "100%", height: 260 }}>
          <ResponsiveContainer>
            <LineChart data={chartData} margin={{ left: 30, right: 20, top: 10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis domain={[0, "auto"]} tickCount={5} tickFormatter={(v:any)=>formatINR(Number(v))} />
              <Tooltip
                formatter={(value: any) => formatINR(Number(value))}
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
              />
              <Line type="monotone" dataKey="value" stroke="#7c3aed" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

export default NetWorthLineChart;
