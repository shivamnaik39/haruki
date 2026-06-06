import api from "@/lib/axios";
import { DashboardSummary, NetWorthSnapshot } from "@/types";

export const getDashboardSummary = async (): Promise<DashboardSummary> => {
  const { data } = await api.get("/dashboard/summary");
  return data;
};

export const postSnapshot = async (): Promise<NetWorthSnapshot> => {
  const { data } = await api.post("/dashboard/snapshot");
  return data;
};

export const getSnapshotHistory = async (): Promise<NetWorthSnapshot[]> => {
  const { data } = await api.get("/dashboard/history");
  return data;
};
