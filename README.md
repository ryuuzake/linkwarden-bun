# LinkSaver - Bookmark Manager

A fullstack bookmark management application built with Bun, Elysia, and React using the Elysia Fullstack Dev Server pattern.

Inspired by Linkwarden's architecture, LinkSaver provides:
- User authentication (email/password)
- Bookmark management with collections and tags
- Automatic screenshot capture via background worker
- Data import/export for backups

## Quick Start

### Prerequisites

- [Bun](https://bun.sh/) (v1.3+)
- Node.js compatible environment

### Setup

```bash
# 1. Install dependencies
bun install

# 2. Install Lightpanda browser binary
bun run install:lightpanda

# 3. Setup environment variables
cp .env.example .env
# Edit .env and add BETTER_AUTH_SECRET (min 32 characters)

# 4. Initialize database
bun run migrate

# 5. Create data directories (if not created automatically)
mkdir -p data/archives
```

### Development

```bash
# Terminal 1: Start fullstack dev server (API + React frontend with HMR)
bun run dev
# Open http://localhost:3000

# Terminal 2: Start Lightpanda CDP server (browser automation)
bun run lightpanda

# Terminal 3: Start screenshot worker (in another terminal)
bun run worker
```

The setup includes:
- **Dev Server**: Elysia API + React frontend with HMR on port 3000
- **Lightpanda**: Lightweight headless browser (CDP server) on port 9222
- **Screenshot Worker**: Captures URLs using Lightpanda
- No Vite required - Bun handles bundling natively

### Production

```bash
# Build to single executable binary
bun run build

# Run production server
NODE_ENV=production ./server
```

**Note**: The `public/` folder must be present alongside the binary for frontend files to be served.

## Project Structure

```
linksaver/
├── src/                    # Backend API
│   ├── index.ts           # Main Elysia server with staticPlugin
│   ├── lib/               # Configuration
│   ├── db/                # Database setup
│   ├── middleware/        # Authentication middleware
│   ├── routes/            # API endpoints
│   ├── services/          # Business logic
│   ├── workers/           # Screenshot worker
│   └── types/             # Type definitions
│
├── public/                # Frontend (React)
│   ├── index.html         # HTML entry point
│   ├── index.tsx          # React entry point
│   ├── components/        # React components
│   ├── pages/             # Page components
│   ├── hooks/             # Custom hooks
│   └── styles/            # Tailwind CSS
│
├── data/                  # Runtime data (gitignored)
│   ├── database.sqlite
│   └── archives/          # Screenshots
│
├── Configuration files
│   ├── package.json       # Dependencies
│   ├── tsconfig.json      # TypeScript config
│   ├── tailwind.config.js # Tailwind CSS
│   ├── bunfig.toml        # Bun config
│   └── components.json    # shadcn/ui config
│
└── Documentation
    ├── AGENTS.md          # Development guidelines
    ├── PLANS.md           # Implementation roadmap
    └── README.md          # This file
```

## Key Features

### MVP (Planned)

- ✅ User authentication (email/password via Better Auth)
- ✅ Bookmark CRUD operations
- ✅ Collections for organizing bookmarks
- ✅ Tags for categorization
- ✅ Screenshot preservation
- ✅ Data import/export
- ✅ Pin/unpin bookmarks
- ✅ Responsive UI with shadcn/ui

### Future Enhancements

- Full-text search
- OAuth social login
- PDF/HTML preservation
- Browser extension
- Collaborative collections

## Architecture

### Elysia Fullstack Dev Server

This project uses the **Elysia Fullstack Dev Server** pattern:

- **Single Process**: Backend API and React frontend run together
- **Native HMR**: Bun provides React Hot Module Reload without Vite
- **Same Origin**: Frontend at `/`, API at `/api/*`
- **Unified Config**: One tsconfig.json, one package.json

Benefits:
- Simplified development workflow (one `bun run dev` command)
- Faster HMR reload cycles
- Easier deployment (single binary)
- Shared type definitions between frontend and backend

### Tech Stack

- **Runtime**: Bun
- **Backend**: ElysiaJS (lightweight Elysia web framework)
- **Database**: SQLite with better-sqlite3
- **Authentication**: Better Auth (email/password)
- **Frontend**: React 18 with React Router
- **State Management**: TanStack Query (server state)
- **UI Framework**: shadcn/ui with Tailwind CSS v4
- **Forms**: React Hook Form + Zod
- **Browser Automation**: Lightpanda (lightweight browser) via Puppeteer-core
- **Screenshot Worker**: Bun-based worker for background processing
- **Language**: TypeScript

## Development

### Adding a New API Route

1. Create in `src/routes/feature.ts`
2. Export a Elysia instance with route handlers
3. Import and use in `src/index.ts`

```typescript
// src/routes/bookmarks.ts
export const bookmarkRoutes = new Elysia({ prefix: '/bookmarks' })
  .get('/', ({ user, error }) => {
    if (!user) return error(401);
    return { data: /* ... */ };
  });

// src/index.ts
app.use(bookmarkRoutes);
```

### Adding a React Component

1. Use `npx shadcn@latest add <component>` for shadcn/ui components
2. Create custom components in `public/components/`
3. Use `@/` path alias for imports

```typescript
// public/components/BookmarkCard.tsx
import { Button } from '@/components/ui/button';
import { useMutation } from '@tanstack/react-query';

export function BookmarkCard({ bookmark }: Props) {
  const mutation = useMutation({
    mutationFn: (id) => 
      fetch(`/api/bookmarks/${id}`, { method: 'DELETE' })
  });
  
  return (
    <div>
      <h3>{bookmark.title}</h3>
      <Button onClick={() => mutation.mutate(bookmark.id)}>Delete</Button>
    </div>
  );
}
```

## Environment Variables

Create a `.env` file (copy from `.env.example`):

```env
# Better Auth
BETTER_AUTH_SECRET=your-secret-key-min-32-characters
BETTER_AUTH_URL=http://localhost:3000

# Database
DATABASE_PATH=./data/database.sqlite
ARCHIVES_PATH=./data/archives

# Server
PORT=3000
NODE_ENV=development
```

**IMPORTANT**: `BETTER_AUTH_SECRET` must be at least 32 characters for security.

## Available Commands

| Command | Purpose |
|---------|---------|
| `bun run install:lightpanda` | Install Lightpanda browser binary |
| `bun run dev` | Start fullstack dev server with HMR |
| `bun run lightpanda` | Start Lightpanda CDP server |
| `bun run worker` | Start screenshot background worker |
| `bun run migrate` | Run Better Auth database migrations |
| `bun run build` | Build production binary |
| `bun run start` | Run production server |
| `bunx tsc --noEmit` | Type check without emitting |

## Contributing

See [AGENTS.md](./AGENTS.md) for development guidelines and code style conventions.

## Resources

- [AGENTS.md](./AGENTS.md) - Development guide and code style
- [PLANS.md](./PLANS.md) - Implementation roadmap and architecture details
- [Elysia Documentation](https://elysiajs.com/)
- [Better Auth Documentation](https://www.better-auth.com/docs)
- [shadcn/ui Documentation](https://ui.shadcn.com/)
- [Bun Documentation](https://bun.sh/)

## License

MIT
