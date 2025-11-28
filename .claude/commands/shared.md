---
description: Load shared package context and guidelines
---

# Shared Package Context

Internal library for code shared across backend, mobile, and web.

## Structure
```
packages/shared/src/
├── entities/       # Domain models (User, Event, Photo)
├── requests/       # API request types
├── responses/      # API response types (extend BaseResponse)
├── enums/          # Shared enumerations
├── schemas/        # Zod validation schemas
└── index.ts        # Main export
```

## Base Response Pattern (CRITICAL)
**ALL responses MUST extend `BaseResponse`**:

```typescript
// packages/shared/src/responses/base.responses.ts
export interface BaseResponse {
  success: boolean;
  error?: string;
}

export interface SimpleResponse extends BaseResponse {
  message?: string;
}

// Example responses
export interface GetUserResponse extends BaseResponse {
  user?: UserEntity;
}

export interface GetEventsResponse extends BaseResponse {
  events?: EventEntity[];
  pagination?: Pagination;
}
```

## Exports
```typescript
// Main export
import { UserEntity, CreateEventRequest, GetEventsResponse } from '@flow/shared';

// Specific modules
import { UserEntity } from '@flow/shared/entities';
import { CreateEventRequest } from '@flow/shared/requests';
import { GetEventsResponse } from '@flow/shared/responses';
import { EventStatus } from '@flow/shared/enums';
```

## When to Add Code
Add to `@flow/shared` when:
- **Request/Response types** used by backend AND frontend (responses MUST extend `BaseResponse`)
- **Entity interfaces** for domain models (User, Event, Photo)
- **Enums** needed across workspaces (EventStatus, InvitationStatus)
- **Validation schemas** (Zod) for input validation
- **Utility functions** truly generic and needed by multiple workspaces

## After Changes
**ALWAYS rebuild after modifying shared package**:
```bash
npm run build:shared
```

This compiles TypeScript to JavaScript in `dist/` so other workspaces can consume it.

## Example Workflow
1. Add new response type to `packages/shared/src/responses/event.responses.ts`
2. Ensure it extends `BaseResponse`
3. Export from `index.ts`
4. Run `npm run build:shared`
5. Use in backend and mobile/web
