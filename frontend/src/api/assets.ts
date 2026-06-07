import api from "@/lib/axios";
import {
  Asset,
  AssetCreate,
  AssetEdit,
  AssetHistory,
  AssetPriceUpdate,
} from "@/types";

export const getAssets = async (): Promise<Asset[]> => {
  const { data } = await api.get("/assets");
  return data;
};

export const createAsset = async (payload: AssetCreate): Promise<Asset> => {
  const { data } = await api.post("/assets", payload);
  return data;
};

export const editAsset = async (
  id: number,
  payload: AssetEdit,
): Promise<Asset> => {
  const { data } = await api.put(`/assets/${id}`, payload);
  return data;
};

export const updateAssetPrice = async (
  id: number,
  payload: AssetPriceUpdate,
): Promise<Asset> => {
  const { data } = await api.post(`/assets/${id}/update`, payload);
  return data;
};

export const deleteAsset = async (id: number): Promise<void> => {
  await api.delete(`/assets/${id}`);
};

export const getAssetHistory = async (id: number): Promise<AssetHistory[]> => {
  const { data } = await api.get(`/assets/${id}/history`);
  return data;
};
