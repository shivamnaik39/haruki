import { Asset } from "@/types";
import { create } from "zustand";

interface AssetStore {
  selectedAsset: Asset | null;
  setSelectedAsset: (asset: Asset | null) => void;

  isAddModalOpen: boolean;
  setAddModalOpen: (open: boolean) => void;

  isEditModalOpen: boolean;
  setEditModalOpen: (open: boolean) => void;

  isPriceUpdateModalOpen: boolean;
  setPriceUpdateModalOpen: (open: boolean) => void;
}

export const useAssetStore = create<AssetStore>((set) => ({
  selectedAsset: null,
  setSelectedAsset: (asset) => set({ selectedAsset: asset }),

  isAddModalOpen: false,
  setAddModalOpen: (open) => set({ isAddModalOpen: open }),

  isEditModalOpen: false,
  setEditModalOpen: (open) => set({ isEditModalOpen: open }),

  isPriceUpdateModalOpen: false,
  setPriceUpdateModalOpen: (open) => set({ isPriceUpdateModalOpen: open }),
}));
