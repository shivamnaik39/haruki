import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import * as XLSX from "xlsx";
import { getDashboardSummary, getSnapshotHistory } from "@/api/dashboard";
import { getAssets } from "@/api/assets";

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

const TYPE_COLORS: Record<string, string> = {
  EQUITY: "#10b981",
  DEBT: "#3b82f6",
  GOLD: "#f59e0b",
  CASH: "#6b7280",
  REAL_ESTATE: "#8b5cf6",
};

export default function ExportButton() {
  const [copied, setCopied] = useState(false);

  const exportJson = async () => {
    const [summary, history, assets] = await Promise.all([
      getDashboardSummary(),
      getSnapshotHistory(),
      getAssets(),
    ]);

    const payload = {
      generated_at: new Date().toISOString(),
      summary,
      history,
      assets,
    };

    try {
      await navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      // fallback: trigger a download if clipboard unavailable
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const now = new Date().toISOString().slice(0, 10);
      downloadBlob(blob, `haruki_dashboard_${now}.json`);
    }
  };

  const exportExcel = async () => {
    const [summary, history, assets] = await Promise.all([
      getDashboardSummary(),
      getSnapshotHistory(),
      getAssets(),
    ]);

    const wb = XLSX.utils.book_new();

    // SummaryByType sheet
    const summarySheet = XLSX.utils.aoa_to_sheet([[]]);
    // Add title and total
    XLSX.utils.sheet_add_aoa(summarySheet, [["Haruki Dashboard Export"]], { origin: "A1" });
    XLSX.utils.sheet_add_aoa(summarySheet, [["Total Current Value", summary.total_current_value]], { origin: "A2" });
    // Add summary data
    const summarySheetData = summary.by_type.map((t: any) => ({ Type: t.type, CurrentValue: t.current_value, AllocationPct: t.allocation_pct }));
    XLSX.utils.sheet_add_json(summarySheet, summarySheetData, { origin: "A3" });

    // Style header row (A3..)
    const headerRange = XLSX.utils.decode_range(summarySheet['!ref'] || "A3:C3");
    for (let C = headerRange.s.c; C <= headerRange.e.c; ++C) {
      const cellAddress = XLSX.utils.encode_cell({ r: 2, c: C });
      if (!summarySheet[cellAddress]) continue;
      summarySheet[cellAddress].s = {
        font: { bold: true, color: { rgb: "FFFFFFFF" } },
        fill: { fgColor: { rgb: "FF374151" } },
      } as any;
    }

    // Color rows based on Type
    for (let r = 3; ; ++r) {
      const typeCell = summarySheet[XLSX.utils.encode_cell({ r, c: 0 })];
      if (!typeCell || !typeCell.v) break;
      const type = String(typeCell.v);
      const hex = TYPE_COLORS[type] || "#c7c7c7";
      const rgb = hex.replace("#", "").toUpperCase();
      // Apply fill to the whole row (A..C)
      for (let c = 0; c <= 2; ++c) {
        const addr = XLSX.utils.encode_cell({ r, c });
        if (!summarySheet[addr]) continue;
        summarySheet[addr].s = {
          fill: { fgColor: { rgb: `FF${rgb}` } },
        } as any;
      }
    }

    XLSX.utils.book_append_sheet(wb, summarySheet, "SummaryByType");

    // History sheet
    const historySheetData = history.map((h: any) => ({ Date: h.date, TotalValue: h.total_value }));
    const historySheet = XLSX.utils.json_to_sheet(historySheetData);
    XLSX.utils.book_append_sheet(wb, historySheet, "History");

    // Assets sheet with details
    const assetsSheetData = assets.map((a: any) => ({ ID: a.id, Name: a.name, Type: a.type, Platform: a.platform, CurrentValue: a.current_value, Notes: a.notes }));
    const assetsSheet = XLSX.utils.json_to_sheet(assetsSheetData);
    // Style header for assets
    const assetsHeaderRange = XLSX.utils.decode_range(assetsSheet['!ref'] || "A1:F1");
    for (let C = assetsHeaderRange.s.c; C <= assetsHeaderRange.e.c; ++C) {
      const cellAddress = XLSX.utils.encode_cell({ r: 0, c: C });
      if (!assetsSheet[cellAddress]) continue;
      assetsSheet[cellAddress].s = {
        font: { color: { rgb: "FFFFFFFF" }, bold: true },
        fill: { fgColor: { rgb: "FF111827" } },
      } as any;
    }
    // Color rows by type column E (Type is column C -> index 2)
    for (let r = 1; ; ++r) {
      const typeCell = assetsSheet[XLSX.utils.encode_cell({ r, c: 2 })];
      if (!typeCell || !typeCell.v) break;
      const type = String(typeCell.v);
      const hex = TYPE_COLORS[type] || "#c7c7c7";
      const rgb = hex.replace("#", "").toUpperCase();
      for (let c = 0; c <= assetsHeaderRange.e.c; ++c) {
        const addr = XLSX.utils.encode_cell({ r, c });
        if (!assetsSheet[addr]) continue;
        assetsSheet[addr].s = { fill: { fgColor: { rgb: `FF${rgb}` } } } as any;
      }
    }
    XLSX.utils.book_append_sheet(wb, assetsSheet, "Assets");

    const now = new Date().toISOString().slice(0, 10);
    XLSX.writeFile(wb, `haruki_dashboard_${now}.xlsx`);
  };

  return (
    <div className="inline-flex items-center gap-2">
      <Button size="sm" variant="ghost" onClick={exportJson}>
        Export JSON
      </Button>
      <Button size="sm" variant="ghost" onClick={exportExcel}>
        Export Excel
      </Button>
      {copied && (
        <div className="fixed left-1/2 top-4 z-50 -translate-x-1/2 rounded-full border border-slate-700/80 bg-slate-900/95 px-4 py-2 text-sm font-semibold text-slate-100 shadow-lg shadow-slate-950/40 backdrop-blur-md">
          JSON copied to clipboard
        </div>
      )}
    </div>
  );
}
