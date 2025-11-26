# Flow App - Monorepo Development Guide

## Project Overview

Flow is a mobile-first event coordination and AI-powered photography app that enables users to organize events and capture moments with friends using AI-generated photo prompts.

### Architecture

This is an npm workspaces monorepo containing:

- **Backend**: Node.js REST API server
- **Mobile**: React Native cross-platform mobile app (iOS & Android)
- **Web**: Next.js landing page and limited web features
- **Shared**: Internal TypeScript library for shared types and utilities

### Technology Stack

| Component   | Technologies                                                                                                       |
| ----------- | ------------------------------------------------------------------------------------------------------------------ |
| **Backend** | Node.js 20+, TypeScript, Express, Prisma ORM, PostgreSQL, JWT Auth, Twilio, OpenAI API, Cloudinary, Winston Logger |
| **Mobile**  | React Native, Expo SDK 54, TypeScript, React Navigation, React Intl, Axios                                         |
| **Web**     | Next.js 16, TypeScript, React 19, Next-Intl, Tailwind CSS 4, Framer Motion                                         |
| **Shared**  | TypeScript, Zod schemas                                                                                            |

### Workspace Names

When using npm workspace commands:

- Backend: `backend`
- Mobile: `mobile`
- Web: `@flow/web`
- Shared: `@flow/shared`

---

## Core Development Principles

### Code Quality Standards

1. **Minimal Comments**: Only add comments for complex logic or method documentation. Code should be self-documenting through clear naming
2. **No Hardcoded Strings**:
   - Backend: Use constants from `@constants/messages`
   - Mobile: Use `react-intl` for internationalization
   - Web: Use `next-intl` for internationalization
3. **Prioritize**: Readability > Maintainability > Performance (but don't sacrifice significant performance)
4. **Type Safety**: Leverage TypeScript strictly - no `any` types without justification
5. **No Git Operations**: Never create commits, push to repositories, or perform any git operations unless explicitly requested by the user

### Package Management

**Always use workspace flag when installing dependencies:**

```bash
npm i <packageName> -w <workspace>

# Examples:
npm i axios -w mobile
npm i express-rate-limit -w backend
npm i framer-motion -w @flow/web
```

### Build & Type Checking Workflow

After any implementation:

1. **Type check the workspace:**

   ```bash
   npx run tsc --noEmit -w <workspace>
   ```

2. **Check for linter errors** (SonarQube rules for maintainability)

3. **If you modified `@flow/shared`:**

   ```bash
   npm run build:shared
   ```

4. **If you modified `prisma/schema.prisma`:**
   ```bash
   npm run prisma:generate
   npm run prisma:push  # ONLY if DATABASE_URL points to localhost!
   ```

### Shared Package Usage

**When to create code in `@flow/shared`:**

- Request/Response interfaces that both backend and frontend use (all responses must extend `BaseResponse`)
- Enums shared across workspaces
- Validation schemas (Zod)
- Utility functions needed by multiple workspaces

**Important**: After modifying any file in `packages/shared/src/`, you must rebuild:

```bash
npm run build:shared
```

---

## Backend Development Guide

### Architecture Pattern

**Layered Architecture:**

```
Routes → Controllers → Services → Prisma (Database)
```

- **Routes**: Define endpoints, HTTP methods, Swagger docs
- **Controllers**: Handle HTTP request/response, status codes, input validation
- **Services**: Contain all business logic, database operations
- **Utilities**: Reusable helper functions

### Folder Structure

```
apps/backend/src/
├── config/           # Singletons & library configurations (logger, database, etc.)
├── constants/        # Centralized message system
│   ├── errors/       # Domain-specific error messages
│   ├── responses/    # Success messages
│   └── validation/   # Validation error messages
├── controllers/      # HTTP request handlers with status codes
├── middleware/       # Express middleware (auth, logging, rate limiting)
├── routes/           # Route definitions + Swagger documentation
├── schemas/          # Zod validation schemas
├── services/         # Business logic & database operations
├── types/            # Backend-only TypeScript interfaces
└── utilities/        # Reusable utility functions
```

### Controller Pattern

Controllers use **static methods**:

```typescript
export class AuthController {
	static async sendOTP(
		req: Request<{}, {}, SendOTPRequestBody>,
		res: Response,
		next: NextFunction,
	): Promise<void> {
		try {
			const { phoneNumber, channel } = req.body;

			// Input validation
			if (!phoneNumber) {
				res.status(400).json({
					success: false,
					error: AUTH_ERRORS.PHONE_NUMBER_REQUIRED,
				});
				return;
			}

			const result = await authService.sendOTP(phoneNumber, channel);

			if (result.success) {
				res.status(200).json(result);
			} else {
				res.status(400).json(result);
			}
		} catch (error) {
			next(error);
		}
	}
}
```

### Service Pattern

Services use **class-based pattern with instance export**:

```typescript
export class AuthService {
	async sendOTP(phoneNumber: string, channel: OTPChannel): Promise<SimpleResponse> {
		try {
			// Business logic here
			logger.info('OTP sent successfully', {
				phoneNumber: maskPhoneNumber(phoneNumber),
				channel,
			});

			return {
				success: true,
				message: SUCCESS_MESSAGES.OTP_SENT,
			};
		} catch (error: any) {
			logger.error('Error in sendOTP service', { error: error.message });
			return {
				success: false,
				error: OPERATION_ERRORS.INTERNAL_SERVER_ERROR,
			};
		}
	}
}

export const authService = new AuthService();
```

### Centralized Message System

**CRITICAL: Never use hardcoded strings in backend responses!**

Always import from the centralized message system:

```typescript
import {
	AUTH_ERRORS,
	USER_ERRORS,
	EVENT_ERRORS,
	VALIDATION_ERRORS,
	SUCCESS_MESSAGES,
	OPERATION_ERRORS,
	// ... other domain-specific error constants
} from '@constants/messages';

// ✅ CORRECT
return { success: false, error: AUTH_ERRORS.INVALID_VERIFICATION_CODE };

// ❌ WRONG - Never use hardcoded strings
return { success: false, error: 'Invalid verification code' };
```

**Message System Structure:**

- `constants/errors/`: Domain-specific error messages (auth, user, event, photo, etc.)
- `constants/responses/`: Success messages
- `constants/validation/`: Input validation errors

### TypeScript Path Aliases

Use these import aliases consistently:

```typescript
import { authService } from '@services/authService';
import { AuthController } from '@controllers/authController';
import { authenticateToken } from '@middleware/authMiddleware';
import logger from '@config/logger';
import { validatePhoneNumber } from '@utilities';
import { AUTH_ERRORS } from '@constants/messages';
```

### Logging Standards

Use Winston logger with appropriate levels:

```typescript
// Info: successful operations
logger.info('User created successfully', { userId, phoneNumber: maskPhoneNumber(phone) });

// Debug: detailed diagnostic information
logger.debug('Fetching event details', { eventId, userId });

// Error: error conditions with context
logger.error('Failed to send notification', {
	error: error.message,
	userId,
	eventId,
});
```

**Important**:

- Mask sensitive data (phone numbers, tokens) in logs
- Don't overshare information - only log what's necessary for traceability and debugging

### Database (Prisma)

**Conventions:**

- Database columns: `snake_case`
- Prisma model fields: `camelCase`
- Use `@map()` to bridge the naming conventions
- Implement soft deletes with `deletedAt` field

**Example Schema:**

```prisma
model User {
  id               String    @id @default(cuid())
  phoneNumber      String    @unique @map("phone_number")
  name             String
  deletedAt        DateTime? @map("deleted_at")
  createdAt        DateTime  @default(now()) @map("created_at")
  updatedAt        DateTime  @updatedAt @map("updated_at")

  @@map("users")
}
```

**Usage in Services:**

```typescript
const user = await prisma.user.findUnique({
	where: { id: userId },
	select: {
		id: true,
		phoneNumber: true,
		name: true,
		deletedAt: true,
	},
});
```

### API Response Format

All API responses follow this structure and **MUST extend `BaseResponse`** from `@flow/shared`:

```typescript
// From @flow/shared/responses
interface BaseResponse {
	success: boolean;
	error?: string;
}

// Success response (extends BaseResponse)
interface SuccessResponse extends BaseResponse {
	success: true;
	data?: T;
	message?: string;
}

// Error response (extends BaseResponse)
interface ErrorResponse extends BaseResponse {
	success: false;
	error: string; // From constants/messages
}
```

Example:

```typescript
// Success
return { success: true, data: user };

// Error
return { success: false, error: USER_ERRORS.NOT_FOUND };
```

### Swagger Documentation

**Update Swagger docs whenever you create/modify endpoints:**

```typescript
/**
 * @swagger
 * /api/auth/send-otp:
 *   post:
 *     summary: Send OTP for phone verification
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               phoneNumber:
 *                 type: string
 *                 example: "+1234567890"
 *     responses:
 *       200:
 *         description: OTP sent successfully
 */
```

### Endpoints Reference

**CRITICAL**: **ALWAYS** update `.claude/endpoints.md` whenever you:

- Create a new endpoint
- Modify an existing endpoint
- Remove an endpoint
- Change endpoint authentication requirements

This file serves as a quick reference for all available API endpoints and their locations. Keeping it updated is **mandatory** for maintaining project documentation accuracy.

---

## Mobile Development Guide

### Architecture

React Native with Expo, using React Navigation for routing and React Intl for localization.

### Folder Structure

```
apps/mobile/src/
├── assets/           # Images, fonts, static resources
├── components/       # Reusable components
│   └── base/         # Low-level layout components (Container, Stack, Text, Icon, SkeletonItem, PaginationDots, LoadingDots)
├── constants/        # Mobile-only constants
├── data/             # JSON data files
├── hooks/            # Custom React hooks (context consumers)
├── navigation/       # React Navigation setup (Stack, Tabs)
├── screens/          # Screen components
│   └── {ScreenName}/
│       ├── {ScreenName}Screen.tsx      # Main screen component
│       ├── {ScreenName}Messages.ts     # Localized messages (react-intl)
│       ├── components/                 # Screen-specific components (optional)
│       └── steps/ or tabs/             # Complex screen subdivisions (optional)
├── services/         # API client & backend communication
│   └── api.ts        # Base API class (singleton)
├── skeletons/        # Loading skeleton components
├── theme/            # Theme system (colors, spacing, typography)
├── utils/            # Utility functions
└── App.tsx           # Entry point
```

**Important Note on `base/` components:**

- The `base/` folder contains **low-level layout and primitive components** only
- Includes: Container, Stack, Text, Icon, SkeletonItem, PaginationDots, LoadingDots
- Does NOT include: Buttons, Inputs, or other higher-level components
- Use `base/` components as building blocks for other components

### Screen Structure Pattern

Each screen follows this pattern:

```
screens/CreateEvent/
├── CreateEventScreen.tsx      # Main component
├── CreateEventMessages.ts     # Localized messages
├── components/                # Screen-specific components (if needed)
└── steps/                     # Multi-step screens (if applicable)
    ├── BasicInfoStep.tsx
    └── DetailsStep.tsx
```

OR for tab-based screens:

```
screens/EventDetails/
├── EventDetailsScreen.tsx
├── EventDetailsMessages.ts
└── tabs/                      # Tab-based sections
    ├── GuestsTab.tsx
    ├── GalleryTab.tsx
    └── DetailsTab.tsx
```

### Component Development Guidelines

#### Performance Hooks

Be intentional with React hooks. Use when beneficial for performance, but prioritize readability:

```typescript
// ✅ Good: useMemo for expensive computations
const sortedEvents = useMemo(() => events.sort((a, b) => a.startDate - b.startDate), [events]);

// ✅ Good: useCallback for callbacks passed to children
const handlePress = useCallback(() => {
	navigation.navigate('EventDetails', { eventId });
}, [eventId, navigation]);

// ❌ Overkill: useMemo for simple operations
const fullName = useMemo(() => `${firstName} ${lastName}`, [firstName, lastName]);

// ✅ Better: Just compute it directly
const fullName = `${firstName} ${lastName}`;
```

Use these hooks appropriately:

- `useState`: Component state
- `useEffect`: Side effects (API calls, subscriptions)
- `useFocusEffect`: Screen-specific effects (re-run on focus)
- `useMemo`: Expensive computations
- `useCallback`: Stable callback references
- `useReducer`: Complex state logic

#### Theming System

**Never use hardcoded colors!** Always use the theme system:

```typescript
import { useTheme } from '@theme/context';

function MyComponent() {
  const theme = useTheme();

  return (
    <View style={{ backgroundColor: theme.colors.background }}>
      <Text style={{ color: theme.colors.textOnBackground }}>Hello</Text>
    </View>
  );
}
```

**Adding Component-Specific Colors:**

When creating a new component, add its colors to `THEME_COLORS` in `apps/mobile/src/theme/colors.ts`:

```typescript
export const THEME_COLORS = {
	// ... existing colors

	myNewComponent: {
		background: BASE_COLORS.neutral700,
		text: BASE_COLORS.white,
		border: BASE_COLORS.neutral500,
	},
};
```

Then use it:

```typescript
const theme = useTheme();
<View style={{ backgroundColor: theme.colors.myNewComponent.background }} />
```

#### Styling

Create StyleSheets inside the same file as the component:

```typescript
import { StyleSheet } from 'react-native';

function MyComponent() {
  const theme = useTheme();

  return <View style={styles.container} />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
});
```

#### Props Interfaces

Always define interfaces for component props:

```typescript
interface MyComponentProps {
	title: string;
	onPress: () => void;
	variant?: 'primary' | 'secondary';
}

function MyComponent({ title, onPress, variant = 'primary' }: MyComponentProps) {
	// ...
}
```

### Internationalization (i18n)

Use React Intl for all user-facing text:

**In Screen Files:**

```typescript
// CreateEventMessages.ts
import { defineMessages } from 'react-intl';

export const CreateEventMessages = defineMessages({
  title: {
    id: 'createEvent.title',
    defaultMessage: 'Create Event',
  },
  submit: {
    id: 'createEvent.submit',
    defaultMessage: 'Create',
  },
});

// CreateEventScreen.tsx
import { useIntl } from 'react-intl';
import { CreateEventMessages } from './CreateEventMessages';

function CreateEventScreen() {
  const intl = useIntl();

  return (
    <Text>{intl.formatMessage(CreateEventMessages.title)}</Text>
  );
}
```

**In Reusable Components:**

Define messages directly in the component file:

```typescript
// components/Button/Button.tsx
import { defineMessages, useIntl } from 'react-intl';

const messages = defineMessages({
  loading: {
    id: 'button.loading',
    defaultMessage: 'Loading...',
  },
});

function Button({ isLoading }: ButtonProps) {
  const intl = useIntl();
  return <Text>{isLoading && intl.formatMessage(messages.loading)}</Text>;
}
```

### API Service Pattern

All API calls go through services that extend the base API class:

```typescript
// services/api.ts - Base class (singleton)
class ApiService {
	async get<T>(endpoint: string): Promise<T> {
		/* ... */
	}
	async post<T>(endpoint: string, data: any): Promise<T> {
		/* ... */
	}
	// ...
}

export const api = new ApiService();

// services/eventService.ts - Domain-specific service
class EventService {
	async getEvents(): Promise<GetEventsResponse> {
		return api.get<GetEventsResponse>('/api/events');
	}

	async createEvent(data: CreateEventRequest): Promise<CreateEventResponse> {
		return api.post<CreateEventResponse>('/api/events', data);
	}
}

export const eventService = new EventService();
```

### Loading States (Skeletons)

Create skeleton components using `SkeletonItem` from base components:

```typescript
import { SkeletonItem } from '@components/base/SkeletonItem';

function EventCardSkeleton() {
  return (
    <View>
      <SkeletonItem width={200} height={20} />
      <SkeletonItem width={150} height={16} style={{ marginTop: 8 }} />
    </View>
  );
}
```

---

## Web Development Guide

### Architecture

Next.js 16 with App Router, TypeScript, Tailwind CSS 4, and Next-Intl for internationalization.

### Purpose

The web app serves as:

1. Landing page for marketing
2. Limited event features accessible without downloading the mobile app
3. Entry point for users who haven't installed the app yet

### Folder Structure

```
apps/web/
├── app/                  # Next.js App Router
│   ├── layout.tsx        # Root layout
│   └── (landing)/        # Route group for landing pages
│       ├── layout.tsx
│       └── page.tsx
├── components/           # Reusable React components
├── i18n/                 # Internationalization setup
├── lib/                  # Utility functions & configurations
├── public/               # Static assets
├── services/             # API client for backend communication
└── next.config.ts        # Next.js configuration
```

### Technologies

- **Framework**: Next.js 16 (App Router)
- **Styling**: Tailwind CSS 4
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Internationalization**: Next-Intl
- **Type Safety**: TypeScript with strict mode

### Development Commands

```bash
# Development server (runs on port 3001)
npm run dev -w @flow/web

# Production build
npm run build -w @flow/web

# Start production server
npm run start -w @flow/web

# Lint
npm run lint -w @flow/web
```

### Internationalization

Use Next-Intl for all user-facing text. Similar pattern to mobile but follows Next.js conventions with server/client component considerations.

---

## Shared Package (`@flow/shared`)

### Purpose

Internal library for code shared across backend, mobile, and web.

### Structure

```
packages/shared/src/
├── entities/       # Domain entity interfaces (User, Event, Photo, etc.)
├── requests/       # API request type definitions
├── responses/      # API response type definitions (all must extend BaseResponse)
├── enums/          # Shared enumerations
├── schemas/        # Zod validation schemas
└── index.ts        # Main barrel export
```

### Base Response Pattern

**ALL responses must extend `BaseResponse`:**

```typescript
// packages/shared/src/responses/base.responses.ts
export interface BaseResponse {
	success: boolean;
	error?: string;
}

export interface SimpleResponse extends BaseResponse {
	message?: string;
}

// Example custom response
export interface GetUserResponse extends BaseResponse {
	user?: UserEntity;
}

export interface GetEventsResponse extends BaseResponse {
	events?: EventEntity[];
	pagination?: Pagination;
}
```

### Package Exports

The package provides modular exports:

```typescript
// Import from main export
import { UserEntity, CreateEventRequest, GetEventsResponse } from '@flow/shared';

// Or import from specific modules
import { UserEntity } from '@flow/shared/entities';
import { CreateEventRequest } from '@flow/shared/requests';
import { GetEventsResponse } from '@flow/shared/responses';
import { EventStatus } from '@flow/shared/enums';
```

### When to Add to Shared

Add code to `@flow/shared` when:

- **Request/Response interfaces** used by both backend and frontend (all responses MUST extend `BaseResponse`)
- **Entity interfaces** representing domain models (User, Event, Photo)
- **Enums** needed across workspaces (EventStatus, InvitationStatus)
- **Validation schemas** (Zod) used for input validation
- **Utility functions** that are truly generic and needed by multiple workspaces

### Building Shared Package

**After ANY change to `packages/shared/src/`:**

```bash
npm run build:shared
```

This compiles TypeScript to JavaScript in the `dist/` folder so other workspaces can consume it.

---

## Development Workflow

### Starting the Project

```bash
# Install dependencies (from root)
npm install

# Start backend (port 3000)
npm run dev:backend

# Start mobile (Expo dev server)
npm run dev:mobile

# Start web (port 3001)
npm run dev:web

# Debug backend with inspector
npm run debug:backend
```

### Common Commands

```bash
# Build everything
npm run build

# Build specific workspace
npm run build:backend
npm run build:web
npm run build:shared

# Type check a workspace
npx run tsc --noEmit -w backend
npx run tsc --noEmit -w mobile
npx run tsc --noEmit -w @flow/web

# Prisma commands
npm run prisma:generate        # Generate Prisma client
npm run prisma:push           # Push schema to DB (localhost only!)

# Install package in specific workspace
npm i <package> -w <workspace>
npm i --save-dev <package> -w <workspace>
```

---

## Common Patterns & Best Practices

### Error Handling

**Backend:**

```typescript
try {
	const result = await someOperation();
	return { success: true, data: result };
} catch (error: any) {
	logger.error('Operation failed', { error: error.message, context });
	return { success: false, error: OPERATION_ERRORS.INTERNAL_SERVER_ERROR };
}
```

**Mobile:**

```typescript
try {
	const response = await api.get('/endpoint');
	setData(response);
} catch (error) {
	console.error('Failed to fetch data:', error);
	Alert.alert('Error', 'Failed to load data');
}
```

### Authentication

Backend uses JWT tokens with phone/OTP verification:

- OTP sent via Twilio (SMS/WhatsApp/Call)
- JWT token returned on successful verification
- `authenticateToken` middleware protects routes

### File Uploads

- Backend: Multer for handling multipart/form-data
- Storage: Cloudinary for image storage
- Optimization: Sharp for image processing

### Environment Variables

Each workspace has its own `.env` file:

- `apps/backend/.env` - Backend configuration
- `apps/web/.env` - Web configuration
- Mobile: Uses Expo environment configuration

Never commit `.env` files to version control!

---

## Performance Considerations

### Backend

- Use database indexes appropriately
- Implement pagination for list endpoints
- Use transactions for multi-step operations
- Cache expensive operations when possible

### Mobile

- Lazy load images with `expo-image`
- Use `React.memo` for expensive components
- Implement virtualized lists for long lists
- Optimize re-renders with `useCallback` and `useMemo` (when beneficial)

### Web

- Use Next.js Image component for optimized images
- Implement code splitting
- Lazy load components when appropriate
- Optimize bundle size

---

## Node & npm Version Requirements

**Minimum versions:**

- Node.js: >= 20.0.0
- npm: >= 10.0.0

Check versions:

```bash
node --version
npm --version
```

---

## Additional Resources

- **Endpoints Reference**: `.claude/endpoints.md` - Quick reference for all API endpoints
- **Prisma Schema**: `apps/backend/prisma/schema.prisma` - Database schema
- **Shared Types**: `packages/shared/src/` - All shared interfaces and types

---

## Key Reminders

1. ✅ Use workspace flag when installing packages
2. ✅ Type check after every implementation
3. ✅ Build `@flow/shared` after modifying it
4. ✅ Never use hardcoded strings (use i18n or constants)
5. ✅ Never use hardcoded colors in mobile (use theme system)
6. ✅ Update Swagger docs when creating/modifying endpoints
7. ✅ **ALWAYS** update `.claude/endpoints.md` when adding/modifying/removing endpoints
8. ✅ Add proper logging in backend (mask sensitive data)
9. ✅ Use centralized message system in backend
10. ✅ Only run `prisma:push` on localhost databases
11. ✅ All responses in `@flow/shared` must extend `BaseResponse`
12. ✅ `base/` components are layout primitives only (no Buttons/Inputs)
13. ✅ Never perform git operations (commits, pushes) unless explicitly requested
