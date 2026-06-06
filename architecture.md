# Architecture

## Stack
| Layer | Technology | Notes |
|---|---|---|
| Frontend | React + Vite + TypeScript | |
| Styling | Tailwind CSS + shadcn/ui | Rhea preset, Radix, dark mode default |
| Routing | React Router v6 | /dashboard, /assets |
| Server state | TanStack Query (React Query) | 30s stale time, 1 retry |
| Client state | Zustand | Filters, modal state, selected asset |
| HTTP | Axios | baseURL http://localhost:8000 |
| Charts | Recharts | Pie + line charts |
| Backend | FastAPI (Python), managed with uv | |
| DB | SQLite (local dev) / PostgreSQL (production) | Switchable via DATABASE_URL env var |
| ORM | SQLAlchemy | |

## Core Entities

### Asset
| Field | Type | Notes |
|---|---|---|
| id | int | primary key |
| name | string | e.g. "HDFC Nifty 50 Fund" |
| type | enum | EQUITY, DEBT, GOLD, CASH, REAL_ESTATE |
| platform | string (nullable) | e.g. "Zerodha", "SBI", "Groww" |
| current_value | float | total current value of holding |
| tags | JSON (list of strings) | free-form labels, e.g. ["long-term", "tax-saving"] |
| date_added | date | when entry was created |

### AssetHistory
| Field | Type | Notes |
|---|---|---|
| id | int | primary key |
| asset_id | int | FK → assets.id (CASCADE delete) |
| value | float | current_value at time of intentional update |
| notes | string (nullable) | optional memo for the update |
| recorded_on | date | date of update |

### NetWorthSnapshot
| Field | Type | Notes |
|---|---|---|
| id | int | primary key |
| date | date | snapshot date |
| total_value | float | sum of all asset current_values at that point |

## Derived Values (computed, not stored)
- `value_change` = current_value − last AssetHistory.value (shown per row in table, computed at query time)
- `allocation_pct` = asset_type_total / total_current_value × 100 (computed in dashboard service)

## Intentional Simplifications (decided Sprint 2)
- No units, no buy_price — user enters total current value directly, not units × price
- No subtype, horizon, liquidity — replaced by free-form tags; no behavior is derived from tags
- No gain/loss tracking — no buy price means no basis for gain/loss; value change over time comes from AssetHistory
- Dashboard breakdown is type-level only (EQUITY, DEBT, GOLD, CASH, REAL_ESTATE)
- Tags are a JSON column (list of strings) — SQLite + PostgreSQL compatible; type constraint enforced in Pydantic, not DB

## Asset Classification

### Type enum (only structured classification remaining)
| Type |
|---|
| EQUITY |
| DEBT |
| GOLD |
| CASH |
| REAL_ESTATE |

### Tags
Free-form strings. UI pre-populates suggestions based on type (e.g. EQUITY suggests "long-term", "tax-saving"). No behavior is derived from tags — they are purely organisational/filterable labels.

## API Structure

### Assets
- `POST   /assets`                  → create asset
- `GET    /assets`                  → list assets (filterable by type, platform, tags)
- `PUT    /assets/{id}`             → edit asset — fix a mistake, no history recorded
- `POST   /assets/{id}/update`      → value update — intentional change, records to AssetHistory
- `GET    /assets/{id}/history`     → value history for a single asset
- `DELETE /assets/{id}`             → remove asset

### Dashboard
- `GET    /dashboard/summary`       → total net worth + breakdown by type
- `POST   /dashboard/snapshot`      → manually save today's net worth snapshot
- `GET    /dashboard/history`       → all snapshots over time (for line chart)

## State Ownership

| State | Owner | Why |
|---|---|---|
| Asset list, dashboard summary, snapshots | TanStack Query | Server data, needs caching + refetch |
| Active filters (type, platform, tags) | Zustand | Shared between AssetFilters and AssetTable |
| Which modal is open | Zustand | UI state, no server involvement |
| Selected asset for edit/update | Zustand | Passed into modals |
| Form input state | Local useState inside form components | Ephemeral, no need to hoist |

## Folder Structure
```
/backend
  main.py                   → FastAPI app entry point, CORS, table creation
  database.py               → DB connection + session (SQLite/Postgres via env var)
  pyproject.toml            → dependencies managed by uv
  uv.lock
  .env.example
  /models
    enums.py                → AssetType only (AssetSubtype, Horizon, Liquidity removed)
    asset_model.py          → SQLAlchemy Asset model (current_value + tags)
    asset_history.py        → SQLAlchemy AssetHistory model (value + notes)
    snapshot.py             → SQLAlchemy NetWorthSnapshot model
  /schemas
    asset_schema.py         → AssetCreate, AssetEdit, AssetPriceUpdate (with notes), AssetResponse
    dashboard_schema.py     → DashboardSummary (type-level only), AssetTypeSummary, SnapshotResponse
  /routes
    assets.py               → Asset endpoints + AssetHistoryResponse inline schema
    dashboard.py            → Dashboard endpoints
  /services
    asset_service.py        → Asset business logic (simplified, no subtype/units/buy_price)
    dashboard_service.py    → Net worth calculations + snapshot logic (type-level only)

/frontend
  index.html                → class="dark" on <html> for global dark mode
  vite.config.ts            → Tailwind plugin + @ alias
  tsconfig.app.json         → strict TS, @ path alias
  /src
    main.tsx                → QueryClientProvider + BrowserRouter entry point
    App.tsx                 → Routes: / → /dashboard, /assets
    index.css               → Tailwind + shadcn CSS variables (Rhea preset)
    /types
      index.ts              → TypeScript interfaces + AssetType enum mirroring backend
    /lib
      axios.ts              → axios instance (baseURL: http://localhost:8000)
      queryClient.ts        → TanStack Query client singleton
      constants.ts          → TAG_SUGGESTIONS: Record<AssetType, string[]> for tag input
      utils.ts              → shadcn cn() helper
    /store
      useAssetStore.ts      → Zustand: filters, selectedAsset, modal open states
    /api
      assets.ts             → getAssets, createAsset, editAsset, updateAssetValue, deleteAsset, getAssetHistory
      dashboard.ts          → getDashboardSummary, postSnapshot, getSnapshotHistory
    /components
      /assets
        AssetTable.tsx        → table with value change vs last history entry per row
        AssetForm.tsx         → create/edit modal, type dropdown, tag input with suggestions
        AssetFilters.tsx      → filter bar (type, platform, tags), explicit Apply button
        PriceUpdateModal.tsx  → modal for POST /assets/{id}/update (new value + notes)
      /dashboard
        NetWorthCard.tsx      → total current value display
        AllocationPieChart.tsx → recharts pie by type
        NetWorthLineChart.tsx  → recharts line from snapshots
        SnapshotButton.tsx    → triggers POST /dashboard/snapshot
      /layout
        Navbar.tsx            → top nav with active route highlighting
    /pages
      DashboardPage.tsx     → stub, wires up dashboard components
      AssetsPage.tsx        → stub, wires up asset components
```