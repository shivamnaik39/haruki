export enum AssetType {
  EQUITY = "EQUITY",
  DEBT = "DEBT",
  GOLD = "GOLD",
  CASH = "CASH",
  REAL_ESTATE = "REAL_ESTATE",
}

export interface Asset {
  id: number;
  name: string;
  type: AssetType;
  platform: string | null;
  current_value: number;
  last_history_value: number | null;
  tags: string[];
  date_added: string;
  last_updated: string | null;
}

export interface AssetHistory {
  id: number;
  asset_id: number;
  value: number;
  notes: string | null;
  recorded_on: string;
}

export interface NetWorthSnapshot {
  id: number;
  date: string;
  total_value: number;
}

export interface AssetCreate {
  name: string;
  type: AssetType;
  platform?: string;
  current_value: number;
  tags?: string[];
}

export interface AssetEdit {
  name?: string;
  type?: AssetType;
  platform?: string;
  current_value?: number;
  tags?: string[];
}

export interface AssetPriceUpdate {
  current_value: number;
  notes?: string;
}

export interface AssetTypeSummary {
  type: AssetType;
  current_value: number;
  allocation_pct: number;
}

export interface DashboardSummary {
  total_current_value: number;
  by_type: AssetTypeSummary[];
}

export interface SnapshotResponse {
  id: number;
  date: string;
  total_value: number;
}
