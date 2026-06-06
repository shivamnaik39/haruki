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

## Sprint 2 — Backend Cleanup + Frontend ✅ SETUP DONE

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
- [x] Dependencies installed: react-router-dom, axios, zustand, @tanstack/react-query, recharts
- [x] Tailwind CSS configured via @tailwindcss/vite plugin
- [x] shadcn/ui initialised (Rhea preset, Radix, dark mode default)
- [x] shadcn components added: button, input, label, select, card, badge, table, dialog, dropdown-menu, tabs, separator
- [x] Path alias @ → src/ configured in vite.config.ts and tsconfig.app.json
- [x] src/types/index.ts — TypeScript interfaces and enums mirroring backend data model
- [x] src/lib/axios.ts — axios instance with baseURL http://localhost:8000
- [x] src/lib/queryClient.ts — TanStack Query client (30s stale time, 1 retry)
- [x] src/lib/constants.ts — TAG_SUGGESTIONS: suggested default tags per AssetType
- [x] src/store/useAssetStore.ts — Zustand store: filters, selected asset, modal open state
- [x] src/api/assets.ts — all asset API calls
- [x] src/api/dashboard.ts — all dashboard API calls
- [x] React Router v6 wired up: / → /dashboard, /assets routes
- [x] Navbar with active route highlighting
- [x] Dark mode enabled globally via class="dark" on <html>

### Components (NEXT)
- [ ] AssetForm.tsx — create/edit modal, type dropdown, free-form tag input with suggestions
- [ ] PriceUpdateModal.tsx — modal for POST /assets/{id}/update (new value + notes)
- [ ] AssetFilters.tsx — filter bar (type, platform, tags) with explicit Apply button
- [ ] AssetTable.tsx — table with value change vs last history entry per row, Edit / Update Value / Delete actions
- [ ] AssetsPage.tsx — wire up filters + table + modals
- [ ] NetWorthCard.tsx — total current value
- [ ] AllocationPieChart.tsx — Recharts pie by type
- [ ] NetWorthLineChart.tsx — Recharts line from snapshots
- [ ] SnapshotButton.tsx — triggers POST /dashboard/snapshot, invalidates history query
- [ ] DashboardPage.tsx — wire up all dashboard components

## Sprint 3 — Testing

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
- Add notes column persistence confirmation (AssetPriceUpdate.notes is sent by frontend, AssetHistory.notes column exists — fully wired, no TODO needed)
- Consider time vs date on AssetHistory.recorded_on if double-update-per-day becomes a problem