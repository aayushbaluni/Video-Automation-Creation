# Backend Structure

```
backend/
├── src/                    # Source code
│   ├── api/                # REST API
│   ├── mcp/                # MCP server
│   ├── db/                 # Database
│   ├── repositories/       # Data access
│   ├── services/           # Business logic
│   ├── pipeline/           # Video orchestration
│   ├── utils/              # Utilities
│   ├── config/             # Configuration
│   └── types/              # TypeScript types
│
├── dist/                   # Build output (git-ignored)
├── output/                 # Generated videos (git-ignored)
├── credentials/            # API credentials (git-ignored)
├── cache/                  # Cache files (git-ignored)
├── temp/                   # Temporary files (git-ignored)
├── node_modules/           # Dependencies (git-ignored)
│
├── docs/                   # Backend-specific docs
│   └── README.md           # Backend documentation
│
├── package.json            # Dependencies
├── pnpm-lock.yaml          # Lockfile (commit this)
├── tsconfig.json           # TypeScript config
├── .npmrc                  # pnpm configuration
├── .env                    # Environment variables (git-ignored)
├── env.template            # Environment template
└── ecosystem.config.cjs    # PM2 configuration
```

## Commands

```bash
# Development
pnpm run dev:api          # Start API server (port 8000)
pnpm run dev:mcp          # Start MCP server

# Database
pnpm run db:migrate       # Run migrations
pnpm run db:seed          # Seed data

# Build
pnpm run build            # Compile TypeScript
pnpm run start:api        # Start production

# Testing
pnpm run test-apis        # Test API connections
pnpm run typecheck        # TypeScript check
pnpm run lint             # Lint code

# CLI
pnpm run generate         # Generate video from CLI
```

## Configuration

Environment variables in `.env`:
- `DATABASE_URL` - PostgreSQL connection
- `PERPLEXITY_API_KEY` - Script generation
- `GOOGLE_CLOUD_TTS_API_KEY` - Text-to-speech
- `PEXELS_API_KEY` - Stock videos
- `JWT_SECRET` - Authentication
- See `env.template` for all variables

## API Endpoints

**Base URL:** http://localhost:8000/api/v1

### Authentication
- `POST /auth/register` - Register
- `POST /auth/login` - Login
- `POST /auth/refresh` - Refresh token
- `GET /auth/me` - Current user

### Pipeline
- `POST /pipeline/generate` - Generate video
- `GET /pipeline/status/:jobId` - Job status
- `GET /pipeline/result/:jobId` - Get result
- `GET /pipeline/download/:jobId` - Download

### API Keys
- `GET /keys` - List keys
- `POST /keys` - Create key
- `DELETE /keys/:id` - Revoke key

### Usage
- `GET /usage/me` - Usage stats
- `GET /usage/videos` - Video list

See `/documentation/API_MCP_PLAN.md` for full API documentation.
