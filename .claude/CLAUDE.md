# Flow App - Quick Reference

Flow is a mobile-first event coordination app with AI-powered photo prompts.

## Workspaces
- Backend: `backend`
- Mobile: `mobile`
- Web: `@flow/web`
- Shared: `@flow/shared`

## Universal Rules

### Code Quality
1. **No hardcoded strings** - Use i18n (mobile/web) or constants (backend)
2. **Type safety** - No `any` without justification
3. **Minimal comments** - Code should be self-documenting
4. **No git operations** - Unless explicitly requested

### Workflow
1. **Install packages**: `npm i <pkg> -w <workspace>`
2. **Type check**: `npm run type-check -w <workspace>`
3. **After modifying shared**: `npm run build:shared`
4. **After modifying Prisma schema**:
   ```bash
   npm run prisma:generate
   npm run prisma:push  # localhost only!
   ```

### Shared Package (`@flow/shared`)
- All responses extend `BaseResponse`
- Add: Request/Response types, Enums, Zod schemas
- After changes: `npm run build:shared`

## Get Context

Use these slash commands when working on specific apps:
- `/backend` - Backend patterns and architecture
- `/mobile` - Mobile patterns and architecture
- `/web` - Web patterns and architecture
- `/shared` - Shared package guidelines

## Node Requirements
- Node.js >= 20.0.0
- npm >= 10.0.0
