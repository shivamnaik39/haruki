#!/bin/bash
# Production mode: builds frontend and runs backend serving built frontend

set -e  # Exit on error

BACKEND_DIR="$(cd "$(dirname "$0")/backend" && pwd)"
FRONTEND_DIR="$(cd "$(dirname "$0")/frontend" && pwd)"

echo "🏗️  Building Haruki for production..."
echo ""

# Build frontend
echo "▶️  Building frontend..."
cd "$FRONTEND_DIR"
npm run build
echo "✅ Frontend built to: $FRONTEND_DIR/dist"
echo ""

# Run backend
echo "▶️  Installing backend dependencies..."
cd "$BACKEND_DIR"
uv sync
echo ""
echo "▶️  Ensuring port 8000 is free..."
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

ensure_port_free 8000

echo "▶️  Starting backend with built frontend..."
echo ""
echo "🎉 Haruki is running!"
echo "   Open: http://localhost:8000"
echo "   Press Ctrl+C to stop"
echo ""

uv run uvicorn main:app --host 0.0.0.0 --port 8000 --workers 4
