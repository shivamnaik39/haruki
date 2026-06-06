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
- Manual entry of holdings (per account/instrument, not lumped by type)
- Two-layer asset classification: Type → Subtype (e.g. EQUITY → INDEX_FUND)
- Auto-derived horizon and liquidity from subtype
- Dashboard showing total net worth + breakdown by type, subtype, horizon, liquidity
- Per-asset performance (current vs invested value, gain/loss)
- Edit vs Update distinction: edit fixes mistakes (no history), update records price change to history
- Manual net worth snapshots
- Basic charts (allocation pie, net worth over time line chart)
- Filter/query assets by type, subtype, horizon, liquidity, platform

## Out of Scope for v1
- Auth (local only, single user)
- Bank/transaction sync
- Loans tracking
- Broker API integration
- Scheduled/automatic snapshots

## Future Scope
- Daily transactions import
- Loan tracking (EMIs, outstanding)
- UPI/bank statement parsing
- ML-based analysis (XIRR, portfolio correlation, trends)
- Alerts and goals
- Automatic snapshots (event-based or scheduled)
- History correction endpoint

## Constraints
- Local only, single user
- No paid third-party services
- Stack: React + FastAPI + SQLite (dev) / PostgreSQL (prod)
- Python managed with uv