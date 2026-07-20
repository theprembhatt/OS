<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Project

Notion-style personal workspace app ("Second Brain") with notes, databases (table/board/list views), calendar, and team settings. Two fixed workspaces: `life` and `work`.

## Commands

- `npm run dev` — dev server on http://localhost:3000
- `npm run build` — production build
- `npm run lint` — ESLint (no typecheck script)

No test suite exists. No `typecheck` script — run `npx tsc --noEmit` manually if needed.

## Architecture

- **Next.js 16** App Router with route group `(app)` and dynamic `[workspace]` segment.
- **All state is client-side** via Zustand (`src/lib/store.ts`). No backend, no database, no API routes. Data is sample/hardcoded in the store.
- **Tiptap** rich text editor with many extensions (tables, task lists, code blocks, etc.).
- **Tailwind CSS v4** via `@tailwindcss/postcss` plugin (not the v3 config format).
- Path alias: `@/*` → `./src/*`.

### Route structure

```
src/app/
├── layout.tsx              # Root layout (minimal, server component)
├── page.tsx                # Root redirect/landing
├── globals.css
└── (app)/
    ├── layout.tsx          # App shell — client component, Sidebar + Header + CommandPalette + BottomNav
    └── [workspace]/
        ├── page.tsx        # Workspace home (notes list)
        ├── notes/[id]/     # Individual note editor
        ├── database/       # Database list
        ├── database/[id]/  # Single database (table/board/list views)
        ├── calendar/       # Calendar view
        └── settings/       # Workspace settings
```

### Key components

- `src/components/ui/` — reusable primitives (Button, Badge, Modal, FormControls, EmptyState)
- `src/components/layout/` — shell pieces (Sidebar, Header, BottomNav, CommandPalette)
- `src/components/database/` — TableView, BoardView, ListView
- `src/components/editor/` — RichTextEditor (Tiptap wrapper)
- `src/components/calendar/` — Calendar
- `src/components/settings/` — SettingsPanel
- `src/components/collaboration/` — TeamSettings
- `src/lib/store.ts` — single Zustand store, all CRUD operations
- `src/lib/types.ts` — all TypeScript types + `WORKSPACES` constant + `EVENT_COLORS`
- `src/lib/utils.ts` — `cn()` helper (clsx + tailwind-merge)

## Gotchas

- **CSS cascade layers**: Tailwind CSS v4 utilities live inside `@layer utilities`. Any CSS rule outside a layer (unlayered) beats layered rules regardless of specificity. The `* { margin: 0; }` reset **must** be inside `@layer base` or it silently kills every `m-*`, `ml-*`, `mr-*`, `mt-*`, `mb-*`, `mx-*`, `my-*`, `p-*`, `gap-*`, etc. utility. Always wrap custom resets/base styles in `@layer base { ... }`.

## Conventions

- Client components use `"use client"` directive (entire app shell and all interactive components are client).
- UI components use `class-variance-authority` (cva) for variants.
- Styling: Tailwind utility classes + CSS custom properties for theming (`var(--bg-primary)`, `var(--header-height)`, etc.).
- No `export default` in barrel files. Named exports preferred.
- Lucide React for icons.
- `uuid` (v4) for ID generation in the store.
