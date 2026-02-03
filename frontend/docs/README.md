# Frontend Structure

```
frontend/
├── src/                           # Source code
│   ├── app/                       # Next.js App Router
│   │   ├── (auth)/                # Auth pages
│   │   │   ├── login/
│   │   │   ├── register/
│   │   │   ├── verify-email/
│   │   │   ├── forgot-password/
│   │   │   └── reset-password/
│   │   ├── (dashboard)/           # Dashboard pages
│   │   │   └── dashboard/
│   │   │       ├── page.tsx       # Overview
│   │   │       ├── generate/      # Video generation
│   │   │       ├── keys/          # API keys
│   │   │       ├── usage/         # Usage analytics
│   │   │       ├── profile/       # User profile
│   │   │       ├── settings/      # Settings
│   │   │       ├── videos/        # Video library
│   │   │       └── mcp-guide/     # MCP setup
│   │   ├── docs/                  # Documentation pages
│   │   ├── help/                  # Help pages
│   │   ├── changelog/             # Changelog
│   │   ├── globals.css            # Global styles
│   │   └── layout.tsx             # Root layout
│   │
│   ├── components/                # React components
│   │   ├── ui/                    # UI primitives (button, card, etc)
│   │   ├── layout/                # Layout components (header, sidebar)
│   │   └── features/              # Feature-specific components
│   │
│   ├── contexts/                  # React contexts
│   │   ├── auth-context.tsx       # Authentication
│   │   └── theme-context.tsx      # Theme
│   │
│   ├── lib/                       # Utilities
│   │   ├── api-client.ts          # API client
│   │   └── utils.ts               # Helpers
│   │
│   └── types/                     # TypeScript types
│
├── public/                        # Static assets
│
├── docs/                          # Frontend-specific docs
│   ├── README.md                  # This file
│   └── specs/                     # UI specs
│
├── node_modules/                  # Dependencies (git-ignored)
│
├── package.json                   # Dependencies
├── pnpm-lock.yaml                 # Lockfile (commit this)
├── next.config.js                 # Next.js config
├── tailwind.config.ts             # Tailwind CSS config
├── postcss.config.js              # PostCSS config
├── tsconfig.json                  # TypeScript config
├── .npmrc                         # pnpm configuration
├── .eslintrc.json                 # ESLint config
├── .env.local                     # Environment (git-ignored)
└── .env.example                   # Environment template
```

## Commands

```bash
# Development
pnpm run dev              # Start dev server (port 3000)

# Build
pnpm run build            # Build for production
pnpm start                # Start production server

# Code Quality
pnpm run lint             # Lint code
pnpm run typecheck        # TypeScript check (if configured)
```

## Configuration

Environment variables in `.env.local`:
```bash
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
```

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **UI:** React 18
- **Styling:** Tailwind CSS
- **Components:** Custom UI library (based on Radix UI primitives)
- **State:** React Context API
- **HTTP:** Fetch API
- **TypeScript:** Fully typed

## Design System

See `/ui-design/` folder for complete design system documentation:
- Color tokens
- Spacing system
- Typography
- Component guidelines
- Accessibility standards

## Authentication Flow

1. User registers → Email verification
2. User logs in → JWT access token + refresh token
3. Tokens stored in httpOnly cookies (secure)
4. Auto-refresh on token expiry

## Features

- **Dashboard:** Overview, quick stats, recent videos
- **Video Generation:** Full pipeline with progress tracking
- **API Keys:** Create, list, revoke API keys
- **Usage Analytics:** Track requests, costs, videos
- **Profile:** Update account settings
- **MCP Guide:** Setup instructions for AI agents

See `/documentation/FRONTEND_INTEGRATION_GUIDE.md` for API integration details.
