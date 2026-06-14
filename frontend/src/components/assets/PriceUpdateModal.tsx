2; // src/components/assets/PriceUpdateModal.tsx
import { updateAssetPrice } from "@/api/assets";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAssetStore } from "@/store/useAssetStore";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

export function PriceUpdateModal() {
  const queryClient = useQueryClient();
  const { selectedAsset, isPriceUpdateModalOpen, setPriceUpdateModalOpen } =
    useAssetStore();

  const [newValue, setNewValue] = useState("");
  const [notes, setNotes] = useState("");

  const onClose = () => {
    setPriceUpdateModalOpen(false);
    setNewValue("");
    setNotes("");
  };

  const mutation = useMutation({
    mutationFn: () =>
      updateAssetPrice(selectedAsset!.id, {
        current_value: parseFloat(newValue),
        notes: notes.trim() || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["assets"] });
      // Dashboard summary and history depend on asset values — refresh them
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      onClose();
    },
  });

  const isValid =
    newValue !== "" &&
    !isNaN(parseFloat(newValue)) &&
    parseFloat(newValue) >= 0;

  if (!selectedAsset) return null;

  return (
    <Dialog open={isPriceUpdateModalOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Update Value</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          {/* Current value reference */}
          <div className="rounded-md bg-muted px-3 py-2 text-sm">
            <span className="text-muted-foreground">Current value — </span>
            <span className="font-medium">
              ₹{selectedAsset.current_value.toLocaleString("en-IN")}
            </span>
            <p className="text-muted-foreground mt-0.5 truncate">
              {selectedAsset.name}
            </p>
          </div>

          {/* New value */}
          <div className="space-y-1.5">
            <Label htmlFor="new_value">New Value (₹)</Label>
            <Input
              id="new_value"
              type="number"
              min="0"
              placeholder="e.g. 55000"
              value={newValue}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setNewValue(e.target.value)
              }
              autoFocus
            />
          </div>

          {/* Notes */}
          <div className="space-y-1.5">
            <Label htmlFor="notes">
              Notes{" "}
              <span className="text-muted-foreground text-xs">(optional)</span>
            </Label>
            <Input
              id="notes"
              placeholder="e.g. Post Q2 rebalancing"
              value={notes}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setNotes(e.target.value)
              }
            />
          </div>

          {/* Error */}
          {mutation.isError && (
            <p className="text-sm text-destructive">
              Something went wrong. Please try again.
            </p>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              onClick={() => mutation.mutate()}
              disabled={!isValid || mutation.isPending}
            >
              {mutation.isPending ? "Saving..." : "Update"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
