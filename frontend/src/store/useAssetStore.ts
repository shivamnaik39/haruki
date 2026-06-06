import { Asset, AssetType } from "@/types";
import { create } from "zustand";

export interface AssetFilters {
  types: AssetType[];
  platforms: string[];
  tags: string[];
}

interface AssetStore {
  filters: AssetFilters;
  setFilters: (filters: AssetFilters) => void;
  clearFilters: () => void;

  selectedAsset: Asset | null;
  setSelectedAsset: (asset: Asset | null) => void;

  isAddModalOpen: boolean;
  setAddModalOpen: (open: boolean) => void;

  isEditModalOpen: boolean;
  setEditModalOpen: (open: boolean) => void;

  isPriceUpdateModalOpen: boolean;
  setPriceUpdateModalOpen: (open: boolean) => void;
}

const emptyFilters: AssetFilters = {
  types: [],
  platforms: [],
  tags: [],
};

export const useAssetStore = create<AssetStore>((set) => ({
  filters: emptyFilters,
  setFilters: (filters) => set({ filters }),
  clearFilters: () => set({ filters: emptyFilters }),

  selectedAsset: null,
  setSelectedAsset: (asset) => set({ selectedAsset: asset }),

  isAddModalOpen: false,
  setAddModalOpen: (open) => set({ isAddModalOpen: open }),

  isEditModalOpen: false,
  setEditModalOpen: (open) => set({ isEditModalOpen: open }),

  isPriceUpdateModalOpen: false,
  setPriceUpdateModalOpen: (open) => set({ isPriceUpdateModalOpen: open }),
}));
