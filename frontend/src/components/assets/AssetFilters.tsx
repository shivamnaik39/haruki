// src/components/assets/AssetFilters.tsx
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useAssetStore } from "@/store/useAssetStore";
import { Asset, AssetType } from "@/types";

const ASSET_TYPE_LABELS: Record<AssetType, string> = {
  [AssetType.EQUITY]: "Equity",
  [AssetType.DEBT]: "Debt",
  [AssetType.GOLD]: "Gold",
  [AssetType.CASH]: "Cash",
  [AssetType.REAL_ESTATE]: "Real Estate",
};

interface AssetFiltersProps {
  assets: Asset[]; // full unfiltered list — used to derive available platforms + tags
}

export function AssetFilters({ assets }: AssetFiltersProps) {
  const { filters, setFilters, clearFilters } = useAssetStore();

  // Derive available platforms and tags from actual data
  const availablePlatforms = Array.from(
    new Set(
      assets.map((a) => a.platform).filter((p): p is string => p !== null),
    ),
  ).sort();

  const availableTags = Array.from(
    new Set(assets.flatMap((a) => a.tags)),
  ).sort();

  const toggleType = (type: AssetType) => {
    const exists = filters.types.includes(type);
    setFilters({
      ...filters,
      types: exists
        ? filters.types.filter((t) => t !== type)
        : [...filters.types, type],
    });
  };

  const togglePlatform = (platform: string) => {
    const exists = filters.platforms.includes(platform);
    setFilters({
      ...filters,
      platforms: exists
        ? filters.platforms.filter((p) => p !== platform)
        : [...filters.platforms, platform],
    });
  };

  const toggleTag = (tag: string) => {
    const exists = filters.tags.includes(tag);
    setFilters({
      ...filters,
      tags: exists
        ? filters.tags.filter((t) => t !== tag)
        : [...filters.tags, tag],
    });
  };

  const hasActiveFilters =
    filters.types.length > 0 ||
    filters.platforms.length > 0 ||
    filters.tags.length > 0;

  return (
    <div className="space-y-3">
      {/* Type toggles */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-muted-foreground w-16 shrink-0">
          Type
        </span>
        <div className="flex flex-wrap gap-1.5">
          {Object.values(AssetType).map((type) => {
            const active = filters.types.includes(type);
            return (
              <button
                key={type}
                onClick={() => toggleType(type)}
                className={cn(
                  "text-xs px-3 py-1 rounded-full border transition-colors",
                  active
                    ? "bg-primary text-primary-foreground border-primary"
                    : "text-muted-foreground border-border hover:border-foreground hover:text-foreground",
                )}
              >
                {ASSET_TYPE_LABELS[type]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Platform toggles — only render if any assets have a platform */}
      {availablePlatforms.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-muted-foreground w-16 shrink-0">
            Platform
          </span>
          <div className="flex flex-wrap gap-1.5">
            {availablePlatforms.map((platform) => {
              const active = filters.platforms.includes(platform);
              return (
                <button
                  key={platform}
                  onClick={() => togglePlatform(platform)}
                  className={cn(
                    "text-xs px-3 py-1 rounded-full border transition-colors",
                    active
                      ? "bg-primary text-primary-foreground border-primary"
                      : "text-muted-foreground border-border hover:border-foreground hover:text-foreground",
                  )}
                >
                  {platform}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Tag toggles — only render if any assets have tags */}
      {availableTags.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-muted-foreground w-16 shrink-0">
            Tags
          </span>
          <div className="flex flex-wrap gap-1.5">
            {availableTags.map((tag) => {
              const active = filters.tags.includes(tag);
              return (
                <Badge
                  key={tag}
                  variant={active ? "default" : "outline"}
                  className="cursor-pointer select-none"
                  onClick={() => toggleTag(tag)}
                >
                  {tag}
                </Badge>
              );
            })}
          </div>
        </div>
      )}

      {/* Clear */}
      {hasActiveFilters && (
        <button
          onClick={clearFilters}
          className="text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          Clear filters
        </button>
      )}
    </div>
  );
}
