# Agentic Development Guide for LinkSaver

Guidelines for AI agents operating in this codebase.

## btca

Trigger: user says "use btca" (for codebase/docs questions).
Run: `btca ask -t elysia-monorepo -q "<question>"`

## Essential Commands

### Development
```bash
bun run dev                    # Start both backend + frontend
bun run dev:backend            # Backend only (:3000)
bun run dev:frontend           # Frontend only (:3000)

bun run db:push                # Apply schema changes
bun run db:studio              # Drizzle GUI (:4983)

bun run typecheck              # Type check both apps
bun run typecheck:backend      # Backend only
bun run typecheck:frontend     # Frontend only
```

### Testing
```bash
cd apps/frontend && bun test   # Run frontend tests (vitest)
# Run single test: bun test <test-file>
# Backend tests not configured yet
```

### Build & Deploy
```bash
bun run build                  # Build both apps
bun run build:backend          # Build backend binary
bun run build:frontend         # Build frontend
bun run start:backend          # Run production backend
bun run start:frontend         # Run production frontend
```

### Maintenance
```bash
bun run format                 # Format both apps
bun run lint                   # Not configured yet
```

## Project Structure

**Bun monorepo** with path aliases:
- `apps/backend/` - Elysia API + Drizzle + Better Auth
- `apps/frontend/` - React + shadcn/ui + TanStack Router
- `data/` - SQLite database, archives
- `scripts/` - Utility scripts

**Path Aliases** (defined in `tsconfig.base.json`):
- `@backend` → `./apps/backend/src`
- `@frontend` → `./apps/frontend/src`

## Code Style Guidelines

### Imports
- **Backend**: Elysia/libs → local modules → types. Use `import type` for types only
- **Frontend**: React → libs → local modules → types. Use `@frontend/` alias for all local imports

### Naming Conventions
| Item | Format | Example |
|------|--------|---------|
| React Components | PascalCase | `LoginForm.tsx`, `LinkCard.tsx` |
| Files | kebab-case | `link.service.ts`, `use-links.ts` |
| Variables/Functions | camelCase | `getLinkById`, `isLoading` |
| Constants | UPPER_SNAKE_CASE | `MAX_RETRIES`, `AUTH_TIMEOUT` |
| Database Tables | snake_case | `links`, `link_tags` |
| API Routes | kebab-case | `/api/links`, `/api/collections/:id` |
| Custom Hooks | useXxx | `useLinks`, `useAuth` |

### TypeScript Rules
- **Strict mode enabled** - No `any`, use `unknown` with type guards
- Use `interface` for objects/classes, `type` for unions/literals
- Export types with `export type`
- Add JSDoc comments for services (see link.service.ts)

### Error Handling
**Backend (Elysia)**: Use `error()` helper with status codes and messages
**Frontend (React)**: Handle query errors with `error` state, display destructively

### Forms (TanStack Form + shadcn Field)
Always include `data-invalid` and `aria-invalid` for accessibility. Use `form.Field` pattern.

### Database (Drizzle ORM)
- **Relational API** for queries with relations: `db.query.links.findMany({ with: { tags: true } })`
- **Query builder** for complex filters: `db.select().from(links).where(and(...))`
- Services export functions - never use db directly in components

## shadcn/ui Components

Install new components with:
```bash
bunx shadcn@latest add <component-name>
```

## Architecture Patterns

- **Monorepo**: elysia-monorepo pattern with path aliases
- **Fullstack Dev**: One command runs both API and frontend
- **Auth**: Better Auth with `betterAuthMiddleware` macro for protected routes
- **1 file = 1 export**: Components, services, hooks are single-function exports
- **No index.ts barrels** except in `db/schema/` (for ORM relations)

## Key Files

- `apps/backend/src/services/link.service.ts` - Service patterns
- `apps/frontend/src/components/login-form.tsx` - Form example
- `apps/backend/src/lib/auth.ts` - Better Auth config
- `apps/frontend/src/lib/auth-client.ts` - Better Auth client

## Environment Variables

Backend `.env` in `apps/backend/`:
- `BETTER_AUTH_SECRET` - JWT signing (required)
- `DATABASE_PATH` - SQLite database path
- `BETTER_AUTH_URL` - Base URL for auth

Frontend uses `apps/frontend/.env` for frontend config.

## Troubleshooting

**Type resolution**: Verify `tsconfig.base.json` paths, check `baseUrl: "."`, run typecheck
**Port conflicts**: Backend on :3000, frontend on :3000 (same server)
**Database**: File in `apps/backend/data/`, run `bun run db:push` to apply migrations

## Support Resources

- Elysia: https://elysiajs.com/
- Bun: https://bun.sh/
- Better Auth: https://www.better-auth.com/docs
- shadcn/ui: https://ui.shadcn.com/
- Drizzle ORM: https://orm.drizzle.team/
- TanStack Query: https://tanstack.com/query/latest
