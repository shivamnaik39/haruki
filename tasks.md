# Tasks

## Sprint 1 — Core Backend ✅ DONE

- [x] Project setup (FastAPI + SQLite/PostgreSQL + SQLAlchemy, managed with uv)
- [x] Enum design: AssetType, AssetSubtype, Horizon, Liquidity in models/enums.py
- [x] Auto-derive horizon + liquidity from subtype via SUBTYPE_DEFAULTS mapping
- [x] Asset DB model (asset_model.py)
- [x] AssetHistory DB model (asset_history.py) — records price on intentional updates
- [x] NetWorthSnapshot DB model (snapshot.py)
- [x] Asset Pydantic schemas: AssetCreate (with type+subtype validation), AssetEdit, AssetPriceUpdate, AssetResponse
- [x] Dashboard Pydantic schemas in dashboard_schema.py
- [x] Asset CRUD endpoints
- [x] PUT /assets/{id} — edit (fix mistake, no history)
- [x] POST /assets/{id}/update — price update (records to AssetHistory)
- [x] GET /assets/{id}/history — per-asset price history
- [x] GET /assets with filters: type, subtype, horizon, liquidity, platform
- [x] Dashboard summary endpoint: breakdown by type, subtype, horizon, liquidity
- [x] POST /dashboard/snapshot — manual net worth snapshot
- [x] GET /dashboard/history — all snapshots for line chart

## Sprint 2 — Frontend (NEXT)

- [ ] Project setup (React + Vite)
- [ ] API client setup (axios)
- [ ] Add / Edit asset form (with type → subtype cascade dropdown)
- [ ] Assets list view with gain/loss per asset, filterable
- [ ] Dashboard: total net worth + allocation pie chart (by type and subtype)
- [ ] Dashboard: net worth over time line chart (from snapshots)
- [ ] Manual snapshot trigger button on dashboard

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