#!/bin/bash

# ========================================
# AI Video Automation - Stop Services
# ========================================

echo "🛑 Stopping AI Video Automation services..."

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Kill by PID files
if [ -f "/tmp/ai-video-backend.pid" ]; then
    BACKEND_PID=$(cat /tmp/ai-video-backend.pid)
    echo -e "${YELLOW}Stopping backend (PID: $BACKEND_PID)...${NC}"
    kill $BACKEND_PID 2>/dev/null || true
    rm /tmp/ai-video-backend.pid
fi

if [ -f "/tmp/ai-video-frontend.pid" ]; then
    FRONTEND_PID=$(cat /tmp/ai-video-frontend.pid)
    echo -e "${YELLOW}Stopping frontend (PID: $FRONTEND_PID)...${NC}"
    kill $FRONTEND_PID 2>/dev/null || true
    rm /tmp/ai-video-frontend.pid
fi

# Force kill by port
echo -e "${YELLOW}Killing any remaining processes on ports...${NC}"
lsof -ti:8000 | xargs kill -9 2>/dev/null || true
lsof -ti:3000 | xargs kill -9 2>/dev/null || true
lsof -ti:3001 | xargs kill -9 2>/dev/null || true

# Clean up log files
rm -f /tmp/backend-api.log /tmp/frontend-dev.log

echo -e "${GREEN}✅ All services stopped${NC}"
