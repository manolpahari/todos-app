# TaskFlow

A local-first React todo and productivity app: Inbox / Today / Upcoming / Completed,
projects, priorities, due dates, categories, subtasks, recurring tasks, search & filters,
a dashboard, keyboard shortcuts, and JSON import/export. No backend, no tracking —
everything is stored in your browser.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # vitest
npm run typecheck  # tsc -b --noEmit
npm run build      # production build
```

## Stack (verified against the npm registry, Dec 2025/26)

| Choice | Version | Why |
|---|---|---|
| React | 19.3 | Current stable; functional components + hooks only |
| Vite | 8.4 | Officially recommended bundler/dev server; native ESM + HMR |
| TypeScript | 5.9 | Strict mode. Pinned to 5.x — the 7.x native toolchain is too new to risk for this project |
| Tailwind CSS | 4.3 via `@tailwindcss/vite` | Official Vite-plugin installation route (CSS-first `@theme` tokens, dark variant via `.dark`) |
| Lucide React | 1.96 | Tree-shakeable icons, no extra font |
| Vitest + Testing Library + jsdom | 5 / 16 / 31 | Vite-native test runner |

shadcn/ui was **not** CLI-installed: its components are copy-in source, so the small
primitive set used here (`src/components/ui/primitives.tsx`) follows the same
conventions (variants, `cn()`, CSS variables) without the CLI's dependency churn.
`date-fns` was deliberately skipped — a 130-line local-date module (`src/lib/dates.ts`)
covers everything needed. State is a single `useReducer`-style hook (`useTaskStore`);
no Redux/Zustand needed for one aggregate.

Persistence: **localStorage** over IndexedDB — the state is a small JSON document,
synchronous load on first paint matters more than async query power here. All
reads/writes go through validated parsers in `src/lib/store.ts`; malformed
imports are rejected before any state changes.

## Structure

```
src/types            domain types & constants
src/lib              dates, task logic, validated storage, sample data (pure, tested)
src/hooks            useTaskStore (state + persistence), useTheme
src/components/ui    primitives (Button, Input, Select, Card, …)
src/components/tasks TaskForm, TaskItem, FilterBar, QuickAdd
src/components/layout Sidebar
src/views            Dashboard, TaskView, Settings
```

## Features

- Create / edit / delete / complete / reopen tasks; descriptions, priorities, due dates,
  categories, projects, subtasks with progress.
- Recurring tasks (daily / weekly / monthly) spawn the next occurrence on completion.
- Overdue detection and relative due labels; manual reordering (up/down) in views;
  search + priority / category / due filters + 5 sort modes.
- Dashboard with due-today, overdue, upcoming, completion rate and progress bar.
- Light / dark / system themes; responsive (off-canvas nav on mobile); ARIA labels,
  focus-visible rings, keyboard shortcuts (`N` quick-add, `/` search, `Esc` close).
- Export/import JSON with validation; restore sample data; clear all.

## Limitations

- Single-browser localStorage only (no sync, no multi-device).
- Reordering is keyboard/button up-down, not pointer drag-and-drop.
- No due times, attachments, or notifications.

## Research sources

- Vite — https://vite.dev/guide/
- Tailwind CSS (Vite install) — https://tailwindcss.com/docs/installation/using-vite
- shadcn/ui Vite install — https://ui.shadcn.com/docs/installation/vite
- React docs — https://react.dev/learn
- Package versions checked live via `https://registry.npmjs.org/<pkg>` (dist-tags).

## Retrospective

Hardest calls: Tailwind v4's CSS-first config (no `tailwind.config.js`); keeping
recurrence spawn logic in pure functions so it is testable without rendering; and
choosing localStorage with strict validation over IndexedDB for a single JSON
aggregate. A second iteration would add pointer drag-and-drop, due times, and
IndexedDB only if data volume justified it.
