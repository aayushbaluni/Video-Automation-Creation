#!/bin/bash

# ================================================
# Frontend Quick Restart Script (Clean Build)
# ================================================

set -e

echo "🔄 Restarting frontend with clean build..."
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Kill frontend process
echo -e "${YELLOW}⏹  Stopping frontend...${NC}"
lsof -ti:3000 | xargs kill -9 2>/dev/null || true
sleep 1

# Clean build artifacts
echo -e "${YELLOW}🧹 Cleaning build cache...${NC}"
cd frontend
rm -rf .next
rm -rf node_modules/.cache 2>/dev/null || true

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}📦 Installing dependencies...${NC}"
    pnpm install
fi

# Start development server
echo ""
echo -e "${GREEN}✅ Starting frontend with Turbopack...${NC}"
echo ""
pnpm run dev
