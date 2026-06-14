# Tasks

## Sprint 1 — Core Backend ✅ DONE

- [x] Project setup (FastAPI + SQLite/PostgreSQL + SQLAlchemy, managed with uv)
- [x] Enum design: AssetType in models/enums.py (AssetSubtype, Horizon, Liquidity removed in Sprint 2 cleanup)
- [x] Asset DB model (asset_model.py)
- [x] AssetHistory DB model (asset_history.py)
- [x] NetWorthSnapshot DB model (snapshot.py)
- [x] Asset Pydantic schemas: AssetCreate, AssetEdit, AssetPriceUpdate, AssetResponse
- [x] Dashboard Pydantic schemas in dashboard_schema.py
- [x] Asset CRUD endpoints
- [x] PUT /assets/{id} — edit (fix mistake, no history)
- [x] POST /assets/{id}/update — value update (records to AssetHistory)
- [x] GET /assets/{id}/history — per-asset value history
- [x] GET /assets with filters: type, platform, tags
- [x] Dashboard summary endpoint: breakdown by type only
- [x] POST /dashboard/snapshot — manual net worth snapshot
- [x] GET /dashboard/history — all snapshots for line chart

## Sprint 2 — Backend Cleanup + Frontend Setup ✅ DONE

### Backend Model Cleanup ✅ DONE
- [x] Drop AssetSubtype, Horizon, Liquidity enums from models/enums.py
- [x] Drop units, buy_price, current_price, subtype, horizon, liquidity from Asset model
- [x] Add current_value (float) and tags (JSON) to Asset model
- [x] Simplify AssetHistory: drop price + units, add value (float) + notes (string, nullable)
- [x] Update AssetCreate, AssetEdit schemas — current_value + tags, no subtype/units/buy_price
- [x] Update AssetPriceUpdate schema — current_value + notes
- [x] Update AssetResponse schema — remove invested_amount, reflect new model
- [x] Simplify DashboardSummary — type-level breakdown only, no gain/loss/invested
- [x] Rewrite dashboard_service.py — drop subtype/horizon/liquidity aggregation, use current_value directly
- [x] Rewrite asset_service.py — remove SUBTYPE_DEFAULTS logic, fix update_asset_price to use value+notes
- [x] Update routes/assets.py — fix dead imports, fix AssetHistoryResponse, add tags filter

### Frontend Setup ✅ DONE
- [x] Vite + React + TypeScript project scaffolded
- [x] Dependencies installed: react-router-dom, axios, zustand, @tanstack/react-query, recharts, @tanstack/react-table
- [x] Tailwind CSS configured via @tailwindcss/vite plugin
- [x] shadcn/ui initialised (Rhea preset, Radix, dark mode default)
- [x] shadcn components added: button, input, label, select, card, badge, table, dialog, dropdown-menu, tabs, separator, popover
- [x] Path alias @ → src/ configured in vite.config.ts and tsconfig.app.json
- [x] src/types/index.ts — updated to new model (current_value, tags, last_history_value, no subtype/units/buy_price)
- [x] src/lib/axios.ts — axios instance with baseURL http://localhost:8000
- [x] src/lib/queryClient.ts — TanStack Query client (30s stale time, 1 retry)
- [x] src/lib/constants.ts — TAG_SUGGESTIONS: Record<AssetType, string[]>
- [x] src/store/useAssetStore.ts — Zustand store: selected asset, modal open states
- [x] src/api/assets.ts — all asset API calls, no filter params (client-side filtering)
- [x] src/api/dashboard.ts — all dashboard API calls
- [x] React Router v6 wired up: / → /dashboard, /assets routes
- [x] Navbar with active route highlighting
- [x] Dark mode enabled globally via class="dark" on <html>

## Sprint 3 — Assets UI ✅ DONE

- [x] Add last_history_value: float | None to AssetResponse schema
- [x] Update _to_response in asset_service.py to query most recent AssetHistory.value per asset
- [x] AssetForm.tsx — create/edit modal, type dropdown, tag input with suggestions, two modes
- [x] PriceUpdateModal.tsx — modal for POST /assets/{id}/update (new value + notes)
- [x] AssetTable.tsx — TanStack Table with column sorting, per-column filter popovers, active filter chips, clear all, Edit/Update Value/Delete actions
- [x] AssetsPage.tsx — fetches all assets, passes to AssetTable, wires modals
- [x] Client-side filtering — type (multi), platform (multi), tags (multi, any-match)

## Sprint 3.5 — Bug Fixes + Cleanup ✅ DONE

- [x] Fix value change delta bug — root cause: two updates on same day had same `recorded_on` date, ordering was non-deterministic. Fixed by changing AssetHistory.recorded_on from Date → DateTime; now stores full timestamp
- [x] Add last_updated DateTime column to Asset model — set on both PUT (edit) and POST /update (price update)
- [x] Add last_updated to AssetResponse schema and _to_response
- [x] Fix SQLite cascade delete — SQLite ignores FK constraints by default; fixed by adding PRAGMA foreign_keys=ON event listener in database.py
- [x] Fix UTC → IST display — backend stores UTC, frontend appends "Z" suffix before parsing so browser converts to local time correctly
- [x] Replace date_added column in AssetTable with last_updated — shows date only, full datetime on hover via title attribute
- [x] Delete AssetFilters.tsx — unused dead code
- [x] Clean up useAssetStore.ts — remove AssetFilters interface, filters/setFilters/clearFilters state, emptyFilters constant

## Sprint 4 — Dashboard UI ✅ DONE

- [x] NetWorthCard.tsx — total current value display + breakdown by type
- [x] AllocationPieChart.tsx — Recharts pie by type with descending order and improved labeling
- [x] NetWorthLineChart.tsx — Recharts line from snapshots, empty state handled
- [x] SnapshotButton.tsx — triggers POST /dashboard/snapshot, invalidates history + summary queries, shows top-center toast
- [x] DashboardPage.tsx — wire up all dashboard components with responsive immersive layout and dark theme styling

### Sprint 4 — Dashboard UI Summary

What was completed
- Implemented `/dashboard` page with live backend data.
- Built `NetWorthCard`, `AllocationPieChart`, `NetWorthLineChart`, and `SnapshotButton` components.
- Dashboard summary and history use TanStack Query with `GET /dashboard/summary` and `GET /dashboard/history`.
- Snapshot action now upserts today's snapshot via `POST /dashboard/snapshot`.
- Styled charts and toast notifications for dark theme consistency.

Design notes
- Dashboard keeps three core sections: portfolio summary, allocation, and trend chart.
- Additional analytics should be moved to a separate insights page if needed later.

APIs
- `GET /dashboard/summary` → total net worth + breakdown by type
- `GET /dashboard/history` → snapshot history for line chart
- `POST /dashboard/snapshot` → insert or overwrite today's snapshot

## Sprint 5 — Testing

- [ ] Backend unit tests (pytest)
- [ ] API integration tests
- [ ] Frontend component tests

## Backlog
- Automatic snapshots (event-based or scheduled)
- XIRR calculation for Mutual Funds
- Transaction import (CSV/UPI)
- Loan module (EMIs, outstanding)
- ML-based analysis (trends, correlation)
- Export to CSV
- History correction endpoint (DELETE /assets/{id}/history/{history_id})
- PostgreSQL migration for prod