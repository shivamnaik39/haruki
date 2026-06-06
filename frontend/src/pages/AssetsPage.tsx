// src/pages/AssetsPage.tsx
import { getAssets } from "@/api/assets";
import { AssetFilters } from "@/components/assets/AssetFilters";
import { AssetForm } from "@/components/assets/AssetForm";
import { AssetTable } from "@/components/assets/AssetTable";
import { PriceUpdateModal } from "@/components/assets/PriceUpdateModal";
import { Button } from "@/components/ui/button";
import { useAssetStore } from "@/store/useAssetStore";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useMemo } from "react";

export function AssetsPage() {
  const { filters, setAddModalOpen, selectedAsset } = useAssetStore();

  const {
    data: allAssets = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["assets"],
    queryFn: () => getAssets(),
    staleTime: 30_000,
  });

  const filteredAssets = useMemo(() => {
    return allAssets.filter((asset) => {
      if (filters.types.length > 0 && !filters.types.includes(asset.type)) {
        return false;
      }
      if (
        filters.platforms.length > 0 &&
        (asset.platform === null || !filters.platforms.includes(asset.platform))
      ) {
        return false;
      }
      if (
        filters.tags.length > 0 &&
        !filters.tags.some((tag) => asset.tags.includes(tag))
      ) {
        return false;
      }
      return true;
    });
  }, [allAssets, filters]);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Assets</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Manage and track your holdings
          </p>
        </div>
        <Button onClick={() => setAddModalOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Asset
        </Button>
      </div>

      {/* Filters — pass full unfiltered list so it can derive options */}
      <AssetFilters assets={allAssets} />

      {/* Table — receives filtered list */}
      <AssetTable
        assets={filteredAssets}
        isLoading={isLoading}
        isError={isError}
      />

      {/* Modals */}
      <AssetForm mode="add" />
      <AssetForm mode="edit" asset={selectedAsset ?? undefined} />
      <PriceUpdateModal />
    </div>
  );
}
