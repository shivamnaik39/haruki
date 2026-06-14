import { deleteAsset } from "@/api/assets";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { formatINR } from "@/lib/utils";
import { useAssetStore } from "@/store/useAssetStore";
import { Asset, AssetType } from "@/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ColumnFiltersState,
  createColumnHelper,
  FilterFn,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
} from "@tanstack/react-table";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Filter,
  Pencil,
  Trash2,
  TrendingUp,
  X,
  Landmark,
  Coins,
  Wallet,
  Building2,
} from "lucide-react";
import { useMemo, useState } from "react";

// --- shadcn popover (need to add it)
// run: npx shadcn@latest add popover

const ASSET_TYPE_LABELS: Record<AssetType, string> = {
  [AssetType.EQUITY]: "Equity",
  [AssetType.DEBT]: "Debt",
  [AssetType.GOLD]: "Gold",
  [AssetType.CASH]: "Cash",
  [AssetType.REAL_ESTATE]: "Real Estate",
};

const TYPE_ICONS: Record<string, any> = {
  EQUITY: TrendingUp,
  DEBT: Landmark,
  GOLD: Coins,
  CASH: Wallet,
  REAL_ESTATE: Building2,
};

// use shared formatINR from lib/utils

function ValueChange({
  current,
  last,
}: {
  current: number;
  last: number | null;
}) {
  if (last === null) return <span className="text-muted-foreground">—</span>;
  const diff = current - last;
  const isPositive = diff >= 0;
  return (
    <span className={isPositive ? "text-green-500" : "text-red-500"}>
      {isPositive ? "+" : ""}
      {formatINR(diff)}
    </span>
  );
}

// Sort icon helper
function SortIcon({ sorted }: { sorted: false | "asc" | "desc" }) {
  if (!sorted) return <ArrowUpDown className="h-3.5 w-3.5 opacity-40" />;
  if (sorted === "asc") return <ArrowUp className="h-3.5 w-3.5" />;
  return <ArrowDown className="h-3.5 w-3.5" />;
}

// Filter popover for multi-select columns
function FilterPopover({
  options,
  selected,
  onChange,
  active,
  labelMap,
}: {
  options: string[];
  selected: string[];
  onChange: (values: string[]) => void;
  active: boolean;
  labelMap?: Record<string, string>;
}) {
  const toggle = (val: string) => {
    onChange(
      selected.includes(val)
        ? selected.filter((v) => v !== val)
        : [...selected, val],
    );
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          className={cn(
            "ml-1 inline-flex items-center rounded p-0.5 transition-colors",
            active
              ? "text-primary"
              : "text-muted-foreground hover:text-foreground",
          )}
          onClick={(e) => e.stopPropagation()}
        >
          <Filter className="h-3.5 w-3.5" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-48 p-2" align="start">
        <div className="space-y-1">
          {options.length === 0 && (
            <p className="text-xs text-muted-foreground px-2 py-1">
              No options
            </p>
          )}
          {options.map((opt) => (
            <button
              key={opt}
              onClick={() => toggle(opt)}
              className={cn(
                "w-full text-left text-sm px-2 py-1.5 rounded transition-colors",
                selected.includes(opt)
                  ? "bg-primary text-primary-foreground"
                  : "hover:bg-muted",
              )}
            >
              {labelMap ? labelMap[opt] : opt}
            </button>
          ))}
          {selected.length > 0 && (
            <>
              <div className="border-t my-1" />
              <button
                onClick={() => onChange([])}
                className="w-full text-left text-xs text-muted-foreground px-2 py-1 hover:text-foreground transition-colors"
              >
                Clear
              </button>
            </>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

// Delete confirm dialog
function DeleteConfirmDialog({
  asset,
  onConfirm,
  onCancel,
  isPending,
}: {
  asset: Asset | null;
  onConfirm: () => void;
  onCancel: () => void;
  isPending: boolean;
}) {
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

// Custom filter function for array columns (tags)
const arrIncludesSome: FilterFn<Asset> = (
  row,
  columnId,
  filterValue: string[],
) => {
  if (!filterValue.length) return true;
  const val: string[] = row.getValue(columnId);
  return filterValue.some((f) => val.includes(f));
};

// Custom filter function for single-value columns (type, platform)
const includesValue: FilterFn<Asset> = (
  row,
  columnId,
  filterValue: string[],
) => {
  if (!filterValue.length) return true;
  const val: string = row.getValue(columnId) ?? "";
  return filterValue.includes(val);
};

interface AssetTableProps {
  assets: Asset[];
  isLoading: boolean;
  isError: boolean;
}

const columnHelper = createColumnHelper<Asset>();

export function AssetTable({ assets, isLoading, isError }: AssetTableProps) {
  const queryClient = useQueryClient();
  const { setSelectedAsset, setEditModalOpen, setPriceUpdateModalOpen } =
    useAssetStore();
  const [assetToDelete, setAssetToDelete] = useState<Asset | null>(null);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);

  // Derive filter options from data
  const typeOptions = Object.values(AssetType).map((t) => ASSET_TYPE_LABELS[t]);
  const platformOptions = useMemo(
    () =>
      Array.from(
        new Set(
          assets.map((a) => a.platform).filter((p): p is string => p !== null),
        ),
      ).sort(),
    [assets],
  );
  const tagOptions = useMemo(
    () => Array.from(new Set(assets.flatMap((a) => a.tags))).sort(),
    [assets],
  );

  // Helper to get current filter value for a column
  const getFilter = (colId: string): string[] =>
    (columnFilters.find((f) => f.id === colId)?.value as string[]) ?? [];

  const setFilter = (colId: string, value: string[]) => {
    setColumnFilters((prev) =>
      value.length === 0
        ? prev.filter((f) => f.id !== colId)
        : [...prev.filter((f) => f.id !== colId), { id: colId, value }],
    );
  };

  const deleteMutation = useMutation({
    mutationFn: () => deleteAsset(assetToDelete!.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["assets"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      setAssetToDelete(null);
    },
  });

  const columns = useMemo(
    () => [
      columnHelper.accessor("name", {
        header: ({ column }) => (
          <button
            className="flex items-center gap-1 hover:text-foreground transition-colors"
            onClick={() => column.toggleSorting()}
          >
            Name
            <SortIcon sorted={column.getIsSorted()} />
          </button>
        ),
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
      }),

      columnHelper.accessor("type", {
        header: () => (
          <div className="flex items-center gap-0.5">
            <span>Type</span>
            <FilterPopover
              options={Object.values(AssetType)}
              selected={getFilter("type")}
              onChange={(v) => setFilter("type", v)}
              active={getFilter("type").length > 0}
              labelMap={ASSET_TYPE_LABELS}
            />
          </div>
        ),
        cell: (info) => {
          const val = info.getValue() as AssetType;
          const Icon = TYPE_ICONS[val];
          return (
            <Badge variant="outline" className="flex items-center gap-1 px-2">
              {Icon && <Icon className="h-3.5 w-3.5 text-white" />}
              <span className="text-sm">{ASSET_TYPE_LABELS[val]}</span>
            </Badge>
          );
        },
        filterFn: includesValue,
        enableSorting: true,
      }),

      columnHelper.accessor("platform", {
        header: () => (
          <div className="flex items-center gap-0.5">
            <span>Platform</span>
            <FilterPopover
              options={platformOptions}
              selected={getFilter("platform")}
              onChange={(v) => setFilter("platform", v)}
              active={getFilter("platform").length > 0}
            />
          </div>
        ),
        cell: (info) => (
          <span className="text-muted-foreground">
            {info.getValue() ?? "—"}
          </span>
        ),
        filterFn: includesValue,
        enableSorting: true,
      }),

      columnHelper.accessor("tags", {
        header: () => (
          <div className="flex items-center gap-0.5">
            <span>Tags</span>
            <FilterPopover
              options={tagOptions}
              selected={getFilter("tags")}
              onChange={(v) => setFilter("tags", v)}
              active={getFilter("tags").length > 0}
            />
          </div>
        ),
        cell: (info) => {
          const tags = info.getValue();
          return tags.length > 0 ? (
            <div className="flex flex-wrap gap-1">
              {tags.map((tag) => (
                <Badge key={tag} variant="secondary">
                  {tag}
                </Badge>
              ))}
            </div>
          ) : (
            <span className="text-muted-foreground">—</span>
          );
        },
        filterFn: arrIncludesSome,
        enableSorting: false,
      }),

      columnHelper.accessor("current_value", {
        header: ({ column }) => (
          <button
            className="flex items-center gap-1 hover:text-foreground transition-colors ml-auto"
            onClick={() => column.toggleSorting()}
          >
            Current Value
            <SortIcon sorted={column.getIsSorted()} />
          </button>
        ),
        cell: (info) => (
          <span className="font-medium">{formatINR(info.getValue())}</span>
        ),
      }),

      columnHelper.accessor("last_history_value", {
        id: "value_change",
        header: ({ column }) => (
          <button
            className="flex items-center gap-1 hover:text-foreground transition-colors ml-auto"
            onClick={() => column.toggleSorting()}
          >
            Value Change
            <SortIcon sorted={column.getIsSorted()} />
          </button>
        ),
        cell: (info) => (
          <ValueChange
            current={info.row.original.current_value}
            last={info.getValue()}
          />
        ),
        sortingFn: (rowA, rowB) => {
          const diffA =
            rowA.original.current_value -
            (rowA.original.last_history_value ?? rowA.original.current_value);
          const diffB =
            rowB.original.current_value -
            (rowB.original.last_history_value ?? rowB.original.current_value);
          return diffA - diffB;
        },
      }),

      columnHelper.accessor("last_updated", {
        header: ({ column }) => (
          <button
            className="flex items-center gap-1 hover:text-foreground transition-colors ml-auto"
            onClick={() => column.toggleSorting()}
          >
            Last Updated
            <SortIcon sorted={column.getIsSorted()} />
          </button>
        ),
        cell: (info) => {
          const value = info.getValue();
          if (!value) return <span className="text-muted-foreground">—</span>;
          const date = new Date(value + "Z");
          const dateStr = date.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          });
          const dateTimeStr = date.toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: true,
          });
          return <div className="flex justify-end" title={dateTimeStr}>{dateStr}</div>;
        },
      }),

      columnHelper.display({
        id: "actions",
        header: () => <div className="flex justify-end">Actions</div>,
        cell: (info) => {
          const asset = info.row.original;
          return (
            <div className="flex justify-end gap-1">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  setSelectedAsset(asset);
                  setEditModalOpen(true);
                }}
                title="Edit asset"
              >
                <Pencil className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  setSelectedAsset(asset);
                  setPriceUpdateModalOpen(true);
                }}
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
          );
        },
      }),
    ],
    [platformOptions, tagOptions, columnFilters],
  );

  const table = useReactTable({
    data: assets,
    columns,
    state: { sorting, columnFilters },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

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

  // derive active filter summary
  const activeFilters = columnFilters.flatMap((f) => {
    const values = f.value as string[];
    return values.map((v) => ({
      colId: f.id,
      value: v,
      label: f.id === "type" ? ASSET_TYPE_LABELS[v as AssetType] : v,
    }));
  });

  return (
    <>
      {activeFilters.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pb-2">
          <span className="text-xs text-muted-foreground">Filters:</span>
          {activeFilters.map((f) => (
            <Badge
              key={`${f.colId}-${f.value}`}
              variant="secondary"
              className="gap-1 pr-1 cursor-pointer"
              onClick={() => {
                const current = getFilter(f.colId);
                setFilter(
                  f.colId,
                  current.filter((v) => v !== f.value),
                );
              }}
            >
              {f.label}
              <X className="h-3 w-3" />
            </Badge>
          ))}
          <button
            onClick={() => setColumnFilters([])}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            Clear all
          </button>
        </div>
      )}

      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead key={header.id}>
                  {flexRender(
                    header.column.columnDef.header,
                    header.getContext(),
                  )}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={columns.length}
                className="text-center text-muted-foreground py-8"
              >
                No assets match the current filters.
              </TableCell>
            </TableRow>
          ) : (
            table.getRowModel().rows.map((row) => (
              <TableRow key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cn(
                      ["current_value", "value_change"].includes(
                        cell.column.id,
                      ) && "text-right",
                    )}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          )}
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
