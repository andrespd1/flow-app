---
description: Load web development context and patterns
---

# Web Development Context

Next.js 16 (App Router), TypeScript, Tailwind CSS 4, Next-Intl

## Purpose
- Landing page for marketing
- Limited event features (accessible without app download)
- Entry point for non-app users

## Folder Structure
```
apps/web/
├── app/                  # Next.js App Router
│   ├── layout.tsx        # Root layout
│   └── (landing)/        # Route groups
│       ├── layout.tsx
│       └── page.tsx
├── components/           # React components
├── i18n/                 # Internationalization
├── lib/                  # Utils & config
├── public/               # Static assets
├── services/             # API client
└── next.config.ts        # Next.js config
```

## Technology Stack
- **Framework**: Next.js 16 (App Router)
- **Styling**: Tailwind CSS 4
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **i18n**: Next-Intl
- **Type Safety**: TypeScript (strict mode)

## Commands
```bash
# Dev server (port 3001)
npm run dev -w @flow/web

# Build
npm run build -w @flow/web

# Production server
npm run start -w @flow/web
```

## Key Patterns

### Internationalization (Next-Intl)
Similar to mobile but with Next.js server/client considerations.

### Server vs Client Components
- Default: Server Components
- Use `'use client'` for interactivity

### API Calls
```typescript
// services/eventService.ts
export async function getEvents() {
  const response = await fetch('/api/events');
  return response.json();
}
```

## Styling with Tailwind
```tsx
<div className="flex flex-col gap-4 p-6 bg-neutral-100 rounded-lg">
  <h1 className="text-2xl font-bold text-neutral-900">Title</h1>
</div>
```

## Performance
- Use Next.js Image component
- Implement code splitting
- Lazy load when appropriate
