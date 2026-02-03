# Complete Setup Guide

> **Quick Start:** Run `./start-local.sh` from project root

---

## Prerequisites

- **Node.js** 20+
- **pnpm** 10.28.0+ (⚠️ **REQUIRED** - npm is not supported)
- **PostgreSQL** 16+
- **FFmpeg** (for video rendering)

---

## Installation

### 1. Install pnpm

```bash
npm install -g pnpm
# OR
brew install pnpm
# OR
corepack enable && corepack prepare pnpm@latest --activate
```

### 2. Clone & Install Dependencies

```bash
# Backend
cd backend
pnpm install

# Frontend
cd ../frontend
pnpm install
```

### 3. Configure Environment

```bash
# Copy template
cp backend/env.template backend/.env

# Edit with your API keys
nano backend/.env
```

**Required Variables:**
- `DATABASE_URL` - PostgreSQL connection
- `PERPLEXITY_API_KEY` - Script generation
- `GOOGLE_CLOUD_TTS_API_KEY` - Text-to-speech
- `PEXELS_API_KEY` - Stock videos
- `JWT_SECRET` - Authentication
- `JWT_REFRESH_SECRET` - Refresh tokens

### 4. Setup Database

```bash
# Start PostgreSQL (option 1: brew)
brew services start postgresql@16

# OR (option 2: docker)
docker run -d --name postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=ai_video_automation \
  -p 5432:5432 postgres:16

# Run migrations
cd backend
pnpm run db:migrate

# Optional: Seed admin user
pnpm run db:seed
```

---

## Running Locally

### Option 1: Automated (Recommended)

```bash
./start-local.sh
```

**Opens:**
- Backend API: http://localhost:8000
- Frontend: http://localhost:3000

### Option 2: Manual

```bash
# Terminal 1 - Backend
cd backend
pnpm run dev:api

# Terminal 2 - Frontend  
cd frontend
pnpm run dev
```

### Stop Servers

```bash
./stop-local.sh
# OR press Ctrl+C in each terminal
```

---

## Verification

### Backend Health Check
```bash
curl http://localhost:8000/api/v1/health
# Returns: {"success":true,"data":{"status":"healthy",...}}
```

### Frontend
Open browser: http://localhost:3000

---

## Troubleshooting

### "pnpm: command not found"
```bash
npm install -g pnpm
```

### Port Already in Use
```bash
./stop-local.sh
./start-local.sh
```

### Database Connection Failed
```bash
# Check PostgreSQL
pg_isready
# OR for docker
docker ps | grep postgres

# Start if needed
brew services start postgresql@16
# OR
docker start postgres
```

### Dependencies Out of Sync
```bash
cd backend
rm -rf node_modules pnpm-lock.yaml
pnpm install

cd ../frontend
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

---

## Available Commands

### Backend (`backend/`)
```bash
pnpm run dev:api      # Start API server
pnpm run dev:mcp      # Start MCP server
pnpm run build        # Build for production
pnpm run db:migrate   # Run migrations
pnpm run db:seed      # Seed database
pnpm run generate     # Generate video (CLI)
pnpm run typecheck    # TypeScript check
pnpm run lint         # Lint code
```

### Frontend (`frontend/`)
```bash
pnpm run dev          # Start dev server
pnpm run build        # Build for production
pnpm start            # Start production
pnpm run lint         # Lint code
```

---

## Production Deployment

See `DEPLOYMENT.md` for production setup with PM2, Nginx, and SSL.

---

## ⚠️ Important Rules

### ✅ DO THIS
- ✅ Always use `pnpm install`
- ✅ Always use `pnpm run <script>`
- ✅ Start with `./start-local.sh`
- ✅ Commit `pnpm-lock.yaml`

### ❌ NEVER DO THIS
- ❌ Never use `npm install`
- ❌ Never use `npm run`
- ❌ Never commit `package-lock.json`
- ❌ Never commit `node_modules/`

---

**Status:** ✅ Ready to develop with pnpm!
