// src/components/assets/AssetForm.tsx
import { createAsset, editAsset } from "@/api/assets";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TAG_SUGGESTIONS } from "@/lib/constants";
import { useAssetStore } from "@/store/useAssetStore";
import { Asset, AssetType } from "@/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, X } from "lucide-react";
import { useEffect, useState } from "react";

interface AssetFormProps {
  mode: "add" | "edit";
  asset?: Asset;
}

const ASSET_TYPE_LABELS: Record<AssetType, string> = {
  [AssetType.EQUITY]: "Equity",
  [AssetType.DEBT]: "Debt",
  [AssetType.GOLD]: "Gold",
  [AssetType.CASH]: "Cash",
  [AssetType.REAL_ESTATE]: "Real Estate",
};

export function AssetForm({ mode, asset }: AssetFormProps) {
  const queryClient = useQueryClient();
  const { isAddModalOpen, isEditModalOpen, setAddModalOpen, setEditModalOpen } =
    useAssetStore();

  const isOpen = mode === "add" ? isAddModalOpen : isEditModalOpen;
  const onClose = () =>
    mode === "add" ? setAddModalOpen(false) : setEditModalOpen(false);

  const [name, setName] = useState("");
  const [type, setType] = useState<AssetType | "">("");
  const [platform, setPlatform] = useState("");
  const [currentValue, setCurrentValue] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");

  // Populate form in edit mode
  useEffect(() => {
    if (mode === "edit" && asset) {
      setName(asset.name);
      setType(asset.type);
      setPlatform(asset.platform ?? "");
      setCurrentValue(String(asset.current_value));
      setTags(asset.tags);
    }
  }, [mode, asset]);

  // Reset form when add modal opens
  useEffect(() => {
    if (mode === "add" && isAddModalOpen) {
      setName("");
      setType("");
      setPlatform("");
      setCurrentValue("");
      setTags([]);
      setTagInput("");
    }
  }, [mode, isAddModalOpen]);

  const suggestions =
    type && type in TAG_SUGGESTIONS
      ? TAG_SUGGESTIONS[type as AssetType].filter((s) => !tags.includes(s))
      : [];

  const addTag = (tag: string) => {
    const trimmed = tag.trim();
    if (trimmed && !tags.includes(trimmed)) {
      setTags([...tags, trimmed]);
    }
    setTagInput("");
  };

  const removeTag = (tag: string) => {
    setTags(tags.filter((t) => t !== tag));
  };

  const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag(tagInput);
    }
    if (e.key === "Backspace" && tagInput === "" && tags.length > 0) {
      removeTag(tags[tags.length - 1]);
    }
  };

  const mutation = useMutation({
    mutationFn: () => {
      const payload = {
        name,
        type: type as AssetType,
        platform: platform || undefined,
        current_value: parseFloat(currentValue),
        tags,
      };
      return mode === "add"
        ? createAsset(payload)
        : editAsset(asset!.id, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["assets"] });
      // Update dashboard to reflect new/edited asset
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      onClose();
    },
  });

  const isValid =
    name.trim() !== "" &&
    type !== "" &&
    currentValue !== "" &&
    !isNaN(parseFloat(currentValue));

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {mode === "add" ? "Add Asset" : "Edit Asset"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          {/* Name */}
          <div className="space-y-1.5">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              placeholder="e.g. HDFC Nifty 50 Fund"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          {/* Type */}
          <div className="space-y-1.5">
            <Label>Type</Label>
            <Select
              value={type}
              onValueChange={(v) => {
                setType(v as AssetType);
                setTags([]); // reset tags when type changes
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                {Object.values(AssetType).map((t) => (
                  <SelectItem key={t} value={t}>
                    {ASSET_TYPE_LABELS[t]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Platform */}
          <div className="space-y-1.5">
            <Label htmlFor="platform">
              Platform{" "}
              <span className="text-muted-foreground text-xs">(optional)</span>
            </Label>
            <Input
              id="platform"
              placeholder="e.g. Zerodha, SBI, Groww"
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
            />
          </div>

          {/* Current Value */}
          <div className="space-y-1.5">
            <Label htmlFor="current_value">Current Value (₹)</Label>
            <Input
              id="current_value"
              type="number"
              min="0"
              placeholder="e.g. 50000"
              value={currentValue}
              onChange={(e) => setCurrentValue(e.target.value)}
            />
          </div>

          {/* Tags */}
          <div className="space-y-1.5">
            <Label>
              Tags{" "}
              <span className="text-muted-foreground text-xs">(optional)</span>
            </Label>

            {/* Tag chips + input */}
            <div className="border rounded-md px-3 py-2 flex flex-wrap gap-1.5 min-h-10 focus-within:ring-1 focus-within:ring-ring">
              {tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="gap-1 pr-1">
                  {tag}
                  <button
                    type="button"
                    onClick={() => removeTag(tag)}
                    className="hover:text-destructive transition-colors"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
              <input
                className="flex-1 min-w-24 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                placeholder={tags.length === 0 ? "Type and press Enter" : ""}
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleTagKeyDown}
              />
            </div>

            {/* Suggestions */}
            {suggestions.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {suggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => addTag(s)}
                    className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground border border-dashed rounded-full px-2 py-0.5 transition-colors"
                  >
                    <Plus className="h-3 w-3" />
                    {s}
                  </button>
                ))}
              </div>
            )}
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
              {mutation.isPending
                ? "Saving..."
                : mode === "add"
                  ? "Add Asset"
                  : "Save Changes"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
