# Architecture

## Stack
- Frontend: React + Recharts
- Backend: FastAPI (Python), managed with uv
- DB: SQLite (local dev) / PostgreSQL (production) — switchable via `DATABASE_URL` env var
- ORM: SQLAlchemy

## Core Entities

### Asset
| Field | Type | Notes |
|---|---|---|
| id | int | primary key |
| name | string | e.g. "HDFC Nifty 50 Fund" |
| type | enum | EQUITY, DEBT, GOLD, CASH, REAL_ESTATE |
| subtype | enum | e.g. INDEX_FUND, ELSS, FD, SGB — scoped per type |
| platform | string (nullable) | e.g. "Zerodha", "SBI", "Groww" |
| units | float | quantity held |
| buy_price | float | average buy price per unit |
| current_price | float | latest price per unit |
| horizon | enum | SHORT_TERM, LONG_TERM — derived from subtype |
| liquidity | enum | HIGH, MEDIUM, LOW — derived from subtype |
| date_added | date | when entry was created |

### AssetHistory
| Field | Type | Notes |
|---|---|---|
| id | int | primary key |
| asset_id | int | FK → assets.id (CASCADE delete) |
| price | float | current_price at time of update |
| units | float | units at time of update |
| recorded_on | date | date of update |

### NetWorthSnapshot
| Field | Type | Notes |
|---|---|---|
| id | int | primary key |
| date | date | snapshot date |
| total_value | float | computed total at that point |

## Derived Values (computed, not stored)
- `invested_amount = units * buy_price`
- `current_value = units * current_price`
- `gain_loss = current_value - invested_amount`
- `gain_loss_pct = (gain_loss / invested_amount) * 100`

## Asset Classification

### Type → Subtype mapping
| Type | Subtypes |
|---|---|
| EQUITY | DIRECT_STOCK, EQUITY_MF, ELSS, ETF, INDEX_FUND |
| DEBT | DEBT_MF, FD, PPF, NPS, BONDS |
| GOLD | PHYSICAL_GOLD, GOLD_ETF, SGB |
| CASH | SAVINGS_ACCOUNT, CURRENT_ACCOUNT, WALLET |
| REAL_ESTATE | *(none yet)* |

### Subtype → Horizon / Liquidity (auto-derived)
| Subtype | Horizon | Liquidity |
|---|---|---|
| DIRECT_STOCK, ETF, INDEX_FUND | LONG_TERM | HIGH |
| EQUITY_MF | LONG_TERM | MEDIUM |
| ELSS | LONG_TERM | LOW |
| DEBT_MF | SHORT_TERM | MEDIUM |
| FD, BONDS | SHORT_TERM | LOW |
| PPF, NPS | LONG_TERM | LOW |
| GOLD_ETF, SGB | LONG_TERM | MEDIUM |
| PHYSICAL_GOLD | LONG_TERM | LOW |
| SAVINGS_ACCOUNT, CURRENT_ACCOUNT, WALLET | SHORT_TERM | HIGH |

## API Structure

### Assets
- `POST   /assets`                  → create asset (validates type+subtype combo)
- `GET    /assets`                  → list assets (filterable by type, subtype, horizon, liquidity, platform)
- `PUT    /assets/{id}`             → edit asset — fix a mistake, no history recorded
- `POST   /assets/{id}/update`      → price update — intentional change, records history
- `GET    /assets/{id}/history`     → price history for a single asset
- `DELETE /assets/{id}`             → remove asset

### Dashboard
- `GET    /dashboard/summary`       → net worth + breakdown by type, subtype, horizon, liquidity
- `POST   /dashboard/snapshot`      → manually save today's net worth snapshot
- `GET    /dashboard/history`       → all snapshots over time (for line chart)

## Folder Structure
```
/backend
  main.py                   → FastAPI app entry point, CORS, table creation
  database.py               → DB connection + session (SQLite/Postgres via env var)
  pyproject.toml            → dependencies managed by uv
  uv.lock
  .env.example
  /models
    enums.py                → AssetType, AssetSubtype, Horizon, Liquidity + derived mappings
    asset_model.py          → SQLAlchemy Asset model
    asset_history.py        → SQLAlchemy AssetHistory model
    snapshot.py             → SQLAlchemy NetWorthSnapshot model
  /schemas
    asset_schema.py         → Pydantic schemas: AssetCreate, AssetEdit, AssetPriceUpdate, AssetResponse
    dashboard_schema.py     → Pydantic schemas: DashboardSummary, SnapshotResponse
  /routes
    assets.py               → Asset endpoints
    dashboard.py            → Dashboard endpoints
  /services
    asset_service.py        → Asset business logic
    dashboard_service.py    → Net worth calculations + snapshot logic

/frontend
  /src
    /components             → reusable UI pieces
    /pages                  → Dashboard, Assets
    /api                    → axios calls to backend
```