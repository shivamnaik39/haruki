# haruki

A personal finance tracker for monitoring net worth across asset types - equity, debt, gold, cash, and real estate.

Built with React + FastAPI + SQLite. Local only, single user, no auth.

## Stack

React 19, TypeScript, Vite, Tailwind, shadcn/ui, Recharts, FastAPI, SQLAlchemy, SQLite

## Run locally

Requires Python 3.12+, Node 18+, and [uv](https://astral.sh/blog/uv).

```bash
# Dev mode (frontend on :5173, backend on :8000)
./dev.sh

# Prod mode (single port :8000)
./prod.sh
```