# Architecture

## Stack
| Layer | Technology | Notes |
|---|---|---|
| Frontend | React + Vite + TypeScript | |
| Styling | Tailwind CSS + shadcn/ui | Rhea preset, Radix, dark mode default |
| Routing | React Router v6 | /dashboard, /assets |
| Server state | TanStack Query (React Query) | 30s stale time, 1 retry |
| Client state | Zustand | Modal state, selected asset |
| HTTP | Axios | baseURL http://localhost:8000 |
| Charts | Recharts | Pie + line charts |
| Table | TanStack Table | Sorting, column filtering |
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
| last_updated | datetime (nullable) | set on every PUT or POST /update; null if never edited after creation |

### AssetHistory
| Field | Type | Notes |
|---|---|---|
| id | int | primary key |
| asset_id | int | FK → assets.id (CASCADE delete) |
| value | float | current_value at time of intentional update (old value snapshotted before overwrite) |
| notes | string (nullable) | optional memo for the update |
| recorded_on | datetime | full timestamp of update (was Date in Sprint 3, changed to DateTime in Sprint 3.5 to fix same-day ordering bug) |

### NetWorthSnapshot
| Field | Type | Notes |
|---|---|---|
| id | int | primary key |
| date | date | snapshot date |
| total_value | float | sum of all asset current_values at that point |

## Derived Values (computed, not stored)
- `last_history_value` = most recent AssetHistory.value for an asset (queried in _to_response, returned in AssetResponse)
- `value_change` = current_value − last_history_value (computed in frontend from AssetResponse fields)
- `allocation_pct` = asset_type_total / total_current_value × 100 (computed in dashboard service)

## Intentional Simplifications (decided Sprint 2)
- No units, no buy_price — user enters total current value directly, not units × price
- No subtype, horizon, liquidity — replaced by free-form tags; no behavior is derived from tags
- No gain/loss tracking — no buy price means no basis for gain/loss; value change over time comes from AssetHistory
- Dashboard breakdown is type-level only (EQUITY, DEBT, GOLD, CASH, REAL_ESTATE)
- Tags are a JSON column (list of strings) — SQLite + PostgreSQL compatible; type constraint enforced in Pydantic, not DB

## SQLite-specific configuration (database.py)
Foreign key constraints are disabled in SQLite by default. `ON DELETE CASCADE` on `asset_history.asset_id` is silently ignored without explicitly enabling it. Fixed by adding an event listener:

```python
@event.listens_for(engine, "connect")
def set_sqlite_pragma(dbapi_connection, connection_record):
    cursor = dbapi_connection.cursor()
    cursor.execute("PRAGMA foreign_keys=ON")
    cursor.close()
```

This is SQLite-only behaviour — PostgreSQL enforces FK constraints by default.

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
- `GET    /assets`                  → list all assets (no filter params used from UI — client-side filtering)
- `PUT    /assets/{id}`             → edit asset — fix a mistake, no history recorded, sets last_updated
- `POST   /assets/{id}/update`      → value update — intentional change, records to AssetHistory, sets last_updated
- `GET    /assets/{id}/history`     → value history for a single asset
- `DELETE /assets/{id}`             → remove asset (cascades to asset_history)

### Dashboard
- `GET    /dashboard/summary`       → total net worth + breakdown by type
- `POST   /dashboard/snapshot`      → insert or overwrite today's net worth snapshot
- `GET    /dashboard/history`       → all snapshots over time (for line chart)

## Filtering Strategy
Filtering is entirely client-side. All assets are fetched once via GET /assets (no query params). TanStack Table handles filtering internally via column filter state. This is appropriate for a single-user local tool with a small dataset (expected <100 assets).

Filter dimensions: type (multi-select), platform (multi-select, derived from data), tags (multi-select, any-match, derived from data).

## Timezone Handling
- Backend stores all datetimes in UTC (`datetime.utcnow()`)
- Frontend appends `"Z"` suffix before parsing: `new Date(value + "Z")` — forces browser to treat string as UTC and convert to local time for display
- Display format: date only (`07 Jun 2026`), full datetime on hover via `title` attribute

## State Ownership

| State | Owner | Why |
|---|---|---|
| Asset list, dashboard summary, snapshots | TanStack Query | Server data, needs caching + refetch |
| Column filters, sort state | TanStack Table (local) | UI state scoped to table component |
| Which modal is open | Zustand | UI state, shared across components |
| Selected asset for edit/update | Zustand | Passed into modals |
| Form input state | Local useState inside form components | Ephemeral, no need to hoist |

## Folder Structure
```
/backend
  main.py                   → FastAPI app entry point, CORS, table creation
  database.py               → DB connection + session (SQLite/Postgres via env var); PRAGMA foreign_keys=ON event listener
  pyproject.toml            → dependencies managed by uv
  uv.lock
  .env.example
  /models
    enums.py                → AssetType only
    asset_model.py          → SQLAlchemy Asset model (current_value, tags, last_updated)
    asset_history.py        → SQLAlchemy AssetHistory model (value, notes, recorded_on as DateTime)
    snapshot.py             → SQLAlchemy NetWorthSnapshot model
  /schemas
    asset_schema.py         → AssetCreate, AssetEdit, AssetPriceUpdate, AssetResponse (includes last_history_value, last_updated)
    dashboard_schema.py     → DashboardSummary (type-level only), AssetTypeSummary, SnapshotResponse
  /routes
    assets.py               → Asset endpoints + AssetHistoryResponse inline schema
    dashboard.py            → Dashboard endpoints
  /services
    asset_service.py        → Asset business logic; _to_response queries last AssetHistory per asset (desc recorded_on)
    dashboard_service.py    → Net worth calculations + snapshot logic (type-level only)

/frontend
  index.html                → class="dark" on <html> for global dark mode; index.css linked here (not imported in main.tsx)
  vite.config.ts            → Tailwind plugin + @ alias
  tsconfig.app.json         → strict TS, @ path alias, allowArbitraryExtensions: true, ignoreDeprecations: "6.0"
  tsconfig.json             → references tsconfig.app.json; compilerOptions with baseUrl + paths for VSCode
  components.json           → shadcn config; aliases use src/ prefix (not @/) to avoid file generation bug
  /src
    main.tsx                → QueryClientProvider + BrowserRouter entry point (no CSS import — linked in index.html)
    App.tsx                 → Routes: / → /dashboard, /assets
    index.css               → Tailwind + shadcn CSS variables (Rhea preset)
    /types
      index.ts              → Asset (includes last_updated: string | null), AssetHistory, NetWorthSnapshot,
                              AssetCreate, AssetEdit, AssetPriceUpdate, AssetTypeSummary, DashboardSummary,
                              SnapshotResponse; AssetType enum
    /lib
      axios.ts              → axios instance (baseURL: http://localhost:8000)
      queryClient.ts        → TanStack Query client singleton
      constants.ts          → TAG_SUGGESTIONS: Record<AssetType, string[]>
      utils.ts              → shadcn cn() helper
    /store
      useAssetStore.ts      → Zustand: selectedAsset, modal open states (filters removed — filtering inside TanStack Table)
    /api
      assets.ts             → getAssets (no params), createAsset, editAsset, updateAssetPrice, deleteAsset, getAssetHistory
      dashboard.ts          → getDashboardSummary, postSnapshot, getSnapshotHistory
    /components
      /assets
        AssetTable.tsx        → TanStack Table: sorting, per-column filter popovers, active filter chips,
                                last_updated column (date display, datetime on hover), Edit/Update/Delete row actions
        AssetForm.tsx         → create/edit modal, type dropdown, tag input with suggestions per type
        PriceUpdateModal.tsx  → modal for POST /assets/{id}/update (new value + notes)
      /dashboard
        NetWorthCard.tsx      → summary card with total net worth + type breakdown
        AllocationPieChart.tsx → Recharts pie chart with descending allocation and dark theme labels
        NetWorthLineChart.tsx  → Recharts line chart of snapshot history
        SnapshotButton.tsx    → snapshot action button with top-center saved toast
      /layout
        Navbar.tsx            → top nav with active route highlighting
    /pages
      DashboardPage.tsx     → dashboard page with summary, allocation pie, and snapshot history charts
      AssetsPage.tsx        → fetches all assets via TanStack Query, passes to AssetTable + modals
```

## Known shadcn/ui Issue
shadcn generates component files with `src/lib/utils` and `src/components/ui/` import paths instead of `@/` aliases, despite correct `components.json` config. This is a bug with the `radix-rhea` preset. Workaround: after any `npx shadcn@latest add`, run:
```bash
npm run fix:ui
# defined in package.json as:
# sed -i 's|from "src/|from "@/|g' src/components/ui/*.tsx
```