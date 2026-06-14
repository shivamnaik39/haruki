// src/pages/AssetsPage.tsx
import { getAssets } from "@/api/assets";
import { AssetForm } from "@/components/assets/AssetForm";
import { AssetTable } from "@/components/assets/AssetTable";
import { PriceUpdateModal } from "@/components/assets/PriceUpdateModal";
import { Button } from "@/components/ui/button";
import ExportButton from "@/components/dashboard/ExportButton";
import { useAssetStore } from "@/store/useAssetStore";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";

export function AssetsPage() {
  const { setAddModalOpen, selectedAsset } = useAssetStore();

  const {
    data: allAssets = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["assets"],
    queryFn: () => getAssets(),
    staleTime: 30_000,
  });

  return (
    <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Assets</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Manage and track your holdings
          </p>
        </div>
        <div className="flex items-center gap-3">
          <ExportButton />
          <Button onClick={() => setAddModalOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Asset
          </Button>
        </div>
      </div>

      <AssetTable assets={allAssets} isLoading={isLoading} isError={isError} />

      <AssetForm mode="add" />
      <AssetForm mode="edit" asset={selectedAsset ?? undefined} />
      <PriceUpdateModal />
    </div>
  );
}
