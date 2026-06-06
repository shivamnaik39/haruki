// src/components/assets/AssetTable.tsx
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Pencil, TrendingUp, Trash2 } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useState } from "react";
import { deleteAsset } from "@/api/assets";
import { useAssetStore } from "@/store/useAssetStore";
import { Asset, AssetType } from "@/types";

const ASSET_TYPE_LABELS: Record<AssetType, string> = {
  [AssetType.EQUITY]: "Equity",
  [AssetType.DEBT]: "Debt",
  [AssetType.GOLD]: "Gold",
  [AssetType.CASH]: "Cash",
  [AssetType.REAL_ESTATE]: "Real Estate",
};

function formatINR(value: number): string {
  return `₹${value.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}

function ValueChange({
  current,
  last,
}: {
  current: number;
  last: number | null;
}) {
  if (last === null) {
    return <span className="text-muted-foreground text-sm">—</span>;
  }
  const diff = current - last;
  const isPositive = diff >= 0;
  return (
    <span className={isPositive ? "text-green-500" : "text-red-500"}>
      {isPositive ? "+" : ""}
      {formatINR(diff)}
    </span>
  );
}

interface DeleteConfirmDialogProps {
  asset: Asset | null;
  onConfirm: () => void;
  onCancel: () => void;
  isPending: boolean;
}

function DeleteConfirmDialog({
  asset,
  onConfirm,
  onCancel,
  isPending,
}: DeleteConfirmDialogProps) {
  return (
    <Dialog open={!!asset} onOpenChange={onCancel}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Delete Asset</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">
          Are you sure you want to delete{" "}
          <span className="text-foreground font-medium">{asset?.name}</span>?
          This will also delete all its history. This cannot be undone.
        </p>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={onConfirm}
            disabled={isPending}
          >
            {isPending ? "Deleting..." : "Delete"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

interface AssetTableProps {
  assets: Asset[];
  isLoading: boolean;
  isError: boolean;
}

export function AssetTable({ assets, isLoading, isError }: AssetTableProps) {
  const queryClient = useQueryClient();
  const { setSelectedAsset, setEditModalOpen, setPriceUpdateModalOpen } =
    useAssetStore();

  const [assetToDelete, setAssetToDelete] = useState<Asset | null>(null);

  const deleteMutation = useMutation({
    mutationFn: () => deleteAsset(assetToDelete!.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["assets"] });
      setAssetToDelete(null);
    },
  });

  const handleEdit = (asset: Asset) => {
    setSelectedAsset(asset);
    setEditModalOpen(true);
  };

  const handleUpdateValue = (asset: Asset) => {
    setSelectedAsset(asset);
    setPriceUpdateModalOpen(true);
  };

  if (isLoading) {
    return (
      <div className="text-sm text-muted-foreground py-8 text-center">
        Loading assets...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="text-sm text-destructive py-8 text-center">
        Failed to load assets. Is the backend running?
      </div>
    );
  }

  if (assets.length === 0) {
    return (
      <div className="text-sm text-muted-foreground py-8 text-center">
        No assets found. Add one to get started.
      </div>
    );
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Platform</TableHead>
            <TableHead>Tags</TableHead>
            <TableHead className="text-right">Current Value</TableHead>
            <TableHead className="text-right">Value Change</TableHead>
            <TableHead>Date Added</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {assets.map((asset) => (
            <TableRow key={asset.id}>
              <TableCell className="font-medium">{asset.name}</TableCell>
              <TableCell>
                <Badge variant="outline">{ASSET_TYPE_LABELS[asset.type]}</Badge>
              </TableCell>
              <TableCell className="text-muted-foreground">
                {asset.platform ?? "—"}
              </TableCell>
              <TableCell>
                <div className="flex flex-wrap gap-1">
                  {asset.tags.length > 0 ? (
                    asset.tags.map((tag) => (
                      <Badge key={tag} variant="secondary">
                        {tag}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </div>
              </TableCell>
              <TableCell className="text-right font-medium">
                {formatINR(asset.current_value)}
              </TableCell>
              <TableCell className="text-right">
                <ValueChange
                  current={asset.current_value}
                  last={asset.last_history_value}
                />
              </TableCell>
              <TableCell className="text-muted-foreground">
                {new Date(asset.date_added).toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleEdit(asset)}
                    title="Edit asset"
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleUpdateValue(asset)}
                    title="Update value"
                  >
                    <TrendingUp className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setAssetToDelete(asset)}
                    title="Delete asset"
                    className="hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <DeleteConfirmDialog
        asset={assetToDelete}
        onConfirm={() => deleteMutation.mutate()}
        onCancel={() => setAssetToDelete(null)}
        isPending={deleteMutation.isPending}
      />
    </>
  );
}
