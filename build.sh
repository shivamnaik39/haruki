#!/bin/bash
# Just build the frontend (useful for prep before prod)

set -e

FRONTEND_DIR="$(cd "$(dirname "$0")/frontend" && pwd)"

echo "🏗️  Building frontend..."
cd "$FRONTEND_DIR"
npm run build
echo ""
echo "✅ Frontend built successfully!"
echo "   Output: $FRONTEND_DIR/dist"
