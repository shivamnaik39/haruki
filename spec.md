# Personal Finance Tracker — haruki

## What
A local webapp to track and visualize entire net worth across:
- Stocks (direct equity)
- Mutual Funds (equity, debt, ELSS, index)
- Gold (physical, ETF, SGB)
- Cash / Bank balances (multiple accounts)
- Debt instruments (FD, PPF, NPS, bonds)

## Why
No single tool gives a consolidated view. Own my data.

## Must Have (v1)
- Manual entry of holdings — name, type, platform, current value, optional tags
- Asset type classification: EQUITY, DEBT, GOLD, CASH, REAL_ESTATE
- Free-form tags per asset (no derived behavior — purely organisational)
- Dashboard showing total net worth + breakdown by type
- Value change per asset (current value vs last recorded history entry)
- Edit vs Update distinction: edit fixes mistakes (no history), update records value change to history with optional notes
- Manual net worth snapshots with overwrite semantics for today's snapshot
- Basic charts (allocation pie by type, net worth over time line chart)
- Filter/query assets by type, platform, tags

### Session update
- Completed dashboard page with live backend data.
- Snapshot button now saves and overwrites today’s snapshot while keeping frontend behavior consistent.
- Dashboard UX refined for dark theme: chart labels, tooltip, toast, and layout improvements.

## Out of Scope for v1
- Auth (local only, single user)
- Bank/transaction sync
- Loans tracking
- Broker API integration
- Scheduled/automatic snapshots
- Units / buy price / gain-loss tracking (no performance tracking in v1)
- Subtype, horizon, liquidity as structured fields (replaced by free-form tags)

## Future Scope
- Daily transactions import
- Loan tracking (EMIs, outstanding)
- UPI/bank statement parsing
- ML-based analysis (XIRR, portfolio correlation, trends)
- Alerts and goals
- Automatic snapshots (event-based or scheduled)
- History correction endpoint
- Performance tracking (buy price, units, gain/loss) if needed later

## Constraints
- Local only, single user
- No paid third-party services
- Stack: React + Vite + TypeScript (frontend), FastAPI + Python (backend), SQLite (dev) / PostgreSQL (prod)
- Python managed with uv
- Dark mode only UI