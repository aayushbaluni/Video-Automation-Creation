#!/bin/bash

# ========================================
# AI Video Automation - Start with pnpm
# ========================================

set -e  # Exit on error

echo "🚀 Starting AI Video Automation with pnpm..."
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check if pnpm is installed
if ! command -v pnpm &> /dev/null; then
    echo -e "${RED}❌ ERROR: pnpm is not installed${NC}"
    echo ""
    echo "Please install pnpm first:"
    echo "  npm install -g pnpm"
    echo "  OR"
    echo "  brew install pnpm"
    echo "  OR"
    echo "  corepack enable && corepack prepare pnpm@latest --activate"
    exit 1
fi

echo -e "${GREEN}✓ pnpm found:${NC} $(pnpm --version)"

# Check if .env exists in backend
if [ ! -f "backend/.env" ]; then
    echo -e "${RED}❌ ERROR: backend/.env file not found${NC}"
    echo ""
    echo "Please create backend/.env file:"
    echo "  cp backend/env.template backend/.env"
    echo "  # Then edit backend/.env with your configuration"
    exit 1
fi

echo -e "${GREEN}✓ backend/.env file found${NC}"

# Check if PostgreSQL is running
if ! pg_isready &> /dev/null; then
    echo -e "${YELLOW}⚠ WARNING: PostgreSQL is not running${NC}"
    echo ""
    echo "Starting PostgreSQL..."
    brew services start postgresql@16 || {
        echo -e "${RED}❌ Failed to start PostgreSQL${NC}"
        echo "Please start PostgreSQL manually:"
        echo "  brew services start postgresql@16"
        echo "  OR"
        echo "  docker run -d --name postgres -e POSTGRES_PASSWORD=postgres -p 5432:5432 postgres:16"
        exit 1
    }
    sleep 2
fi

echo -e "${GREEN}✓ PostgreSQL is running${NC}"

# Check if dependencies are installed
if [ ! -d "backend/node_modules" ]; then
    echo -e "${YELLOW}⚠ Installing backend dependencies...${NC}"
    cd backend && pnpm install && cd ..
fi

if [ ! -d "frontend/node_modules" ]; then
    echo -e "${YELLOW}⚠ Installing frontend dependencies...${NC}"
    cd frontend && pnpm install && cd ..
fi

echo -e "${GREEN}✓ Dependencies installed${NC}"

# Kill existing processes on ports 8000 and 3000
if lsof -Pi :8000 -sTCP:LISTEN -t >/dev/null 2>&1 ; then
    echo -e "${YELLOW}⚠ Killing existing process on port 8000...${NC}"
    lsof -ti:8000 | xargs kill -9 2>/dev/null || true
fi

if lsof -Pi :3000 -sTCP:LISTEN -t >/dev/null 2>&1 ; then
    echo -e "${YELLOW}⚠ Killing existing process on port 3000...${NC}"
    lsof -ti:3000 | xargs kill -9 2>/dev/null || true
fi

if lsof -Pi :3001 -sTCP:LISTEN -t >/dev/null 2>&1 ; then
    echo -e "${YELLOW}⚠ Killing existing process on port 3001...${NC}"
    lsof -ti:3001 | xargs kill -9 2>/dev/null || true
fi

echo ""
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}✅ Starting servers with pnpm...${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

# Start backend in background
echo -e "${BLUE}🔧 Starting Backend API...${NC}"
cd backend && pnpm run dev:api > /tmp/backend-api.log 2>&1 &
BACKEND_PID=$!
cd ..
echo "   PID: $BACKEND_PID"

# Wait for backend to start
sleep 3

# Check if backend started successfully
if ! curl -s http://localhost:8000/api/v1/health > /dev/null 2>&1; then
    echo -e "${RED}❌ Backend failed to start${NC}"
    echo "Check logs: tail -f /tmp/backend-api.log"
    kill $BACKEND_PID 2>/dev/null || true
    exit 1
fi

echo -e "${GREEN}   ✓ Backend running on http://localhost:8000${NC}"

# Start frontend in background
echo ""
echo -e "${BLUE}🎨 Starting Frontend...${NC}"
cd frontend && pnpm run dev > /tmp/frontend-dev.log 2>&1 &
FRONTEND_PID=$!
cd ..
echo "   PID: $FRONTEND_PID"

# Wait for frontend to start
sleep 3

# Detect frontend port (3000 or 3001)
FRONTEND_PORT=3000
if curl -s http://localhost:3001 > /dev/null 2>&1; then
    FRONTEND_PORT=3001
fi

echo -e "${GREEN}   ✓ Frontend running on http://localhost:$FRONTEND_PORT${NC}"

# Save PIDs to file for cleanup
echo "$BACKEND_PID" > /tmp/ai-video-backend.pid
echo "$FRONTEND_PID" > /tmp/ai-video-frontend.pid

echo ""
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}🎉 All services started successfully!${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""
echo -e "${YELLOW}📍 Services:${NC}"
echo -e "   ${BLUE}Backend API:${NC}  http://localhost:8000"
echo -e "   ${BLUE}API Health:${NC}   http://localhost:8000/api/v1/health"
echo -e "   ${BLUE}Frontend:${NC}     http://localhost:$FRONTEND_PORT"
echo ""
echo -e "${YELLOW}📝 Logs:${NC}"
echo -e "   ${BLUE}Backend:${NC}  tail -f /tmp/backend-api.log"
echo -e "   ${BLUE}Frontend:${NC} tail -f /tmp/frontend-dev.log"
echo ""
echo -e "${YELLOW}🛑 To stop:${NC}"
echo -e "   ${BLUE}Run:${NC} ./stop-local.sh"
echo -e "   ${BLUE}Or:${NC}  kill $BACKEND_PID $FRONTEND_PID"
echo ""
echo -e "${GREEN}✅ Ready to develop!${NC}"
echo ""
