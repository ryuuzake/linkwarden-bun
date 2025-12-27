# LinkSaver Restructuring Guide: Elysia Fullstack Dev Server

**Date**: December 25, 2024  
**Status**: Complete ✅  
**Architecture**: Elysia Fullstack Dev Server with Bun

---

## Overview

Your LinkSaver bookmark manager has been **restructured from a planned backend/frontend split architecture to the Elysia Fullstack Dev Server pattern**. This guide explains what changed, why, and how to proceed with development.

## What Changed

### Architecture Transformation

**Before (Planned)**:
```
backend/          → Separate Elysia server (port 3000)
  ├── src/
  ├── package.json
  └── bun.lock

frontend/         → Separate Vite/React app (port 5173)
  ├── src/
  ├── package.json
  └── package-lock.json

(3 terminals: backend dev, frontend dev, worker)
```

**After (Current)**:
```
linksaver/        → Single unified fullstack server
  ├── src/        → Backend API (Elysia routes)
  ├── public/     → Frontend (React, served by Elysia)
  ├── package.json → All dependencies in one place
  └── bun.lock

(1-2 terminals: dev server, worker)
```

## Key Benefits

| Aspect | Before | After |
|--------|--------|-------|
| **Dev Servers** | 2 required | 1 required |
| **Package Files** | 2 (backend + frontend) | 1 (root) |
| **Frontend Bundler** | Vite | Bun (native) |
| **Frontend Port** | 5173 | 3000 (same as API) |
| **CORS Setup** | Required | Optional (same origin) |
| **HMR** | Vite HMR | Bun HMR |
| **Build Complexity** | 2 build steps | 1 build (single binary) |
| **Deployment** | 2 separate deployments | 1 unified deployment |

## Files Changed

### Configuration Files Created
- `bunfig.toml` - Bun configuration with Tailwind plugin
- `tailwind.config.js` - Tailwind CSS v4 configuration
- `components.json` - shadcn/ui CLI configuration
- `.env.example` - Updated environment template

### Configuration Files Updated
- `package.json` - Unified dependencies and scripts
- `tsconfig.json` - Added JSX support and path aliases

### Documentation Updated
- `AGENTS.md` - Complete rewrite for fullstack pattern (21 KB)
- `PLANS.md` - Updated project structure and workflow
- `README.md` - Complete rewrite with new setup instructions

### Directory Structure
```
src/               Created (Backend)
├── lib/           Created
├── db/            Created
├── middleware/    Created
├── routes/        Created
├── services/      Created
├── workers/       Created
└── types/         Created

public/            Created (Frontend)
├── lib/           Created
├── components/    Created
├── pages/         Created
├── hooks/         Created
├── types/         Created
└── styles/        Created

data/              Created (Runtime data)
└── archives/      Created (Screenshots)
```

### Placeholder Files Created
**Backend (src/)**:
- `index.ts` - Main Elysia server with staticPlugin
- `lib/auth.ts` - Better Auth configuration
- `middleware/auth.ts` - Authentication middleware
- `db/client.ts` - SQLite client setup
- `workers/screenshot-worker.ts` - Playwright worker
- `types/index.ts` - Type definitions

**Frontend (public/)**:
- `index.html` - HTML entry point
- `index.tsx` - React entry point
- `App.tsx` - Root React component
- `styles/globals.css` - Tailwind CSS
- `lib/auth-client.ts` - Better Auth client
- `lib/utils.ts` - shadcn utilities
- `types/index.ts` - Type definitions

## Development Workflow

### New Workflow (1-2 terminals)

**Terminal 1 - Fullstack Dev Server**:
```bash
bun run dev
# Starts on http://localhost:3000
# Frontend at http://localhost:3000/
# API at http://localhost:3000/api/*
# React HMR enabled - changes auto-reload
```

**Terminal 2 - Screenshot Worker** (optional, in separate terminal):
```bash
bun run worker
# Runs Playwright screenshot capture in background
```

### Key Scripts
```bash
bun run dev         # Start fullstack server (API + React with HMR)
bun run worker      # Start screenshot worker
bun run migrate     # Run Better Auth migrations
bun run build       # Build production binary
bun run start       # Run production server
```

## Import Path Conventions

### Frontend (public/)
Always use `@/` path alias:
```typescript
import { Button } from '@/components/ui/button'
import { useLinks } from '@/hooks/useLinks'
import type { Link } from '@/types'
```

### Backend (src/)
Use relative or absolute imports:
```typescript
import { auth } from './lib/auth'
import { db } from './db/client'
import type { Link } from './types'
```

## Next Steps to Get Started

### 1. Install Dependencies
```bash
cd /home/shiroe/dev/linksaver
bun install
```

### 2. Setup Environment
```bash
cp .env.example .env
# Edit .env file and add BETTER_AUTH_SECRET (min 32 characters)
```

### 3. Initialize Database
```bash
bun run migrate
mkdir -p data/archives
```

### 4. Test the Setup
```bash
bun run dev
# Navigate to http://localhost:3000
# You should see "Welcome to LinkSaver"
```

### 5. Start Development

**To continue implementing features, proceed with**:

1. **Better Auth Integration**
   - Set up authentication routes in `src/routes/auth.ts`
   - Implement login/register pages in `public/pages/`
   - Use Better Auth client in `public/lib/auth-client.ts`

2. **API Routes**
   - Create `src/routes/links.ts` for bookmark CRUD
   - Create `src/routes/collections.ts` for collections
   - Create `src/routes/tags.ts` for tags
   - Mount routes in `src/index.ts`

3. **React Components**
   - Build UI components in `public/components/`
   - Create pages in `public/pages/`
   - Use TanStack Query for API calls in custom hooks

4. **Database Schema**
   - Create `src/db/schema.sql` with custom tables
   - Run migrations with `bun run migrate`

5. **Screenshot Worker**
   - Implement screenshot capture logic in `src/workers/screenshot-worker.ts`
   - Connect to database for pending screenshots
   - Run separately with `bun run worker`

## Important Notes

### Path Aliases
- `@/` maps to `public/` directory (frontend only)
- Works in TypeScript, React components, and imports
- Configured in `tsconfig.json` paths section

### Static File Serving
- Frontend served from `public/` directory
- API routes at `/api/*` take precedence
- HMR enabled for React hot reload

### Tailwind CSS v4
- Uses native Tailwind v4 (not v3)
- Configured with `bun-plugin-tailwind`
- CSS imports with `@import "tailwindcss"`

### Production Deployment
```bash
bun run build           # Creates single executable binary
./server                # Run production binary
# Note: public/ folder must be present with the binary
```

## Configuration Reference

### bunfig.toml
```toml
[serve.static]
plugins = ["bun-plugin-tailwind"]
```

### tsconfig.json Key Settings
```json
{
  "jsx": "react-jsx",
  "paths": {
    "@/*": ["public/*"]
  }
}
```

### Package Scripts (package.json)
```json
{
  "scripts": {
    "dev": "bun run --watch src/index.ts",
    "worker": "bun run --watch src/workers/screenshot-worker.ts",
    "migrate": "bunx @better-auth/cli migrate",
    "build": "bun build --compile --target bun --outfile server src/index.ts",
    "start": "NODE_ENV=production ./server"
  }
}
```

## Documentation Files

### AGENTS.md (21 KB)
Complete development guide including:
- Architecture overview
- Quick start commands
- Project structure
- Code style guidelines
- Development patterns
- Full reference sections

### PLANS.md (35 KB)
Implementation roadmap including:
- MVP feature set
- Database schema
- Backend architecture
- API endpoints reference
- Implementation phases

### README.md (6.7 KB)
User-facing documentation including:
- Quick start guide
- Project structure overview
- Key features
- Development workflow
- Contributing guidelines

## Troubleshooting

### HMR Not Working
- Ensure `await staticPlugin()` in `src/index.ts`
- Check that React files are in `public/` directory
- Verify browser console for HMR connection errors

### Path Alias Not Resolving
- `@/` only works for `public/` directory
- For backend imports, use relative paths
- Verify `tsconfig.json` has `baseUrl` and `paths` configured

### Database Issues
- Run `bun run migrate` to initialize Better Auth tables
- Ensure `data/database.sqlite` exists
- Check that `DATABASE_PATH` in `.env` is correct

### Tailwind CSS Not Applying
- Verify `bun-plugin-tailwind` in `bunfig.toml`
- Check that CSS files use `@import "tailwindcss"`
- Restart dev server after CSS changes

## Support Resources

- **AGENTS.md** - Full development guidelines
- **PLANS.md** - Implementation roadmap  
- **README.md** - Setup and architecture
- **Elysia Docs** - https://elysiajs.com/
- **Bun Docs** - https://bun.sh/
- **Better Auth** - https://www.better-auth.com/docs
- **shadcn/ui** - https://ui.shadcn.com/

---

## Summary

Your LinkSaver project is now fully restructured and ready for MVP implementation using the **Elysia Fullstack Dev Server pattern**. 

**Key takeaways**:
- ✅ Single development server (no Vite needed)
- ✅ Built-in HMR for React components
- ✅ Unified codebase in one directory
- ✅ Simplified deployment (one binary)
- ✅ Same-origin API and frontend

**Next action**: Run `bun install` and `bun run dev` to start developing!
