#!/bin/bash
# Development mode: runs frontend dev server + backend with reload

set -e  # Exit on error

BACKEND_DIR="$(cd "$(dirname "$0")/backend" && pwd)"
FRONTEND_DIR="$(cd "$(dirname "$0")/frontend" && pwd)"

# Ensure a given port is free or kill existing Haruki processes using it
ensure_port_free() {
  local PORT="$1"
  local PIDS=""
  if command -v lsof >/dev/null 2>&1; then
    PIDS=$(lsof -ti tcp:"$PORT" 2>/dev/null || true)
  else
    PIDS=$(ss -ltnp 2>/dev/null | awk -vP=":$PORT" '$0~P {for(i=1;i<=NF;i++) if ($i ~ /pid=/) {gsub(/.*pid=/,"",$i); gsub(/,/, "", $i); print $i}}' || true)
  fi

  if [ -z "$PIDS" ]; then
    return 0
  fi

  for pid in $PIDS; do
    cmd=$(ps -p $pid -o args= --no-heading 2>/dev/null || true)
    if echo "$cmd" | grep -qE "uvicorn|python|main:app"; then
      echo "▶️  Killing existing Haruki process on port $PORT (PID $pid): $cmd"
      kill "$pid" 2>/dev/null || kill -9 "$pid" 2>/dev/null || true
    else
      echo "⚠️  Port $PORT is in use by PID $pid ($cmd) — not owned by Haruki. Aborting."
      exit 1
    fi
  done
  sleep 0.5
}

echo "🚀 Starting Haruki in development mode..."
echo ""
echo "Frontend (Vite dev server): http://localhost:5173"
echo "Backend API: http://localhost:8000"
echo "Press Ctrl+C to stop all services"
echo ""

# Cleanup function to stop both processes
cleanup() {
  echo ""
  echo "⏹️  Stopping services..."
  kill $FRONTEND_PID $BACKEND_PID 2>/dev/null || true
  exit 0
}

trap cleanup SIGINT SIGTERM

# Start frontend
echo "▶️  Starting frontend dev server..."
cd "$FRONTEND_DIR"
npm run dev > /tmp/haruki-frontend.log 2>&1 &
FRONTEND_PID=$!
echo "   Frontend PID: $FRONTEND_PID"

# Start backend
echo "▶️  Installing backend dependencies..."
cd "$BACKEND_DIR"
uv sync > /dev/null 2>&1
echo "▶️  Ensuring port 8000 is free..."
ensure_port_free 8000
echo "▶️  Starting backend..."
uv run uvicorn main:app --reload > /tmp/haruki-backend.log 2>&1 &
BACKEND_PID=$!
echo "   Backend PID: $BACKEND_PID"

echo ""
echo "✅ Services started. View logs:"
echo "   Frontend: tail -f /tmp/haruki-frontend.log"
echo "   Backend: tail -f /tmp/haruki-backend.log"
echo ""

# Wait for both processes
wait
