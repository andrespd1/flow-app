---
description: Load backend development context and patterns
---

# Backend Development Context

## Architecture
**Layered Pattern**: Routes → Controllers → Services → Prisma

## Folder Structure
```
apps/backend/src/
├── config/          # Singletons (logger, database)
├── constants/       # Centralized messages
│   ├── errors/      # Domain errors (auth, user, event)
│   ├── responses/   # Success messages
│   └── validation/  # Validation errors
├── controllers/     # HTTP handlers (static methods)
├── middleware/      # Express middleware
├── routes/          # Routes + Swagger docs
├── schemas/         # Zod validation
├── services/        # Business logic (class instances)
├── types/           # Backend-only types
└── utilities/       # Helper functions
```

## Key Patterns

### Controllers (Static Methods)
```typescript
export class AuthController {
  static async sendOTP(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { phoneNumber } = req.body;

      if (!phoneNumber) {
        res.status(400).json({
          success: false,
          error: AUTH_ERRORS.PHONE_NUMBER_REQUIRED
        });
        return;
      }

      const result = await authService.sendOTP(phoneNumber);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
}
```

### Services (Class Instances)
```typescript
export class AuthService {
  async sendOTP(phoneNumber: string): Promise<SimpleResponse> {
    try {
      // Business logic
      logger.info('OTP sent', { phoneNumber: maskPhoneNumber(phoneNumber) });
      return { success: true, message: SUCCESS_MESSAGES.OTP_SENT };
    } catch (error: any) {
      logger.error('sendOTP failed', { error: error.message });
      return { success: false, error: OPERATION_ERRORS.INTERNAL_SERVER_ERROR };
    }
  }
}

export const authService = new AuthService();
```

### Messages (CRITICAL - Never Hardcode!)
```typescript
import { AUTH_ERRORS, SUCCESS_MESSAGES } from '@constants/messages';

// ✅ CORRECT
return { success: false, error: AUTH_ERRORS.INVALID_CODE };

// ❌ WRONG
return { success: false, error: 'Invalid code' };
```

## Response Format
All responses extend `BaseResponse` from `@flow/shared`:
```typescript
// Success
{ success: true, data: user }

// Error
{ success: false, error: USER_ERRORS.NOT_FOUND }
```

## Database (Prisma)
- Columns: `snake_case`
- Model fields: `camelCase`
- Use `@map()` to bridge naming
- Soft deletes with `deletedAt`

## Logging
```typescript
// Mask sensitive data
logger.info('User created', { userId, phoneNumber: maskPhoneNumber(phone) });
logger.error('Failed operation', { error: error.message, context });
```

## Path Aliases
```typescript
import { authService } from '@services/authService';
import { AuthController } from '@controllers/authController';
import { authenticateToken } from '@middleware/authMiddleware';
import logger from '@config/logger';
import { validatePhoneNumber } from '@utilities';
import { AUTH_ERRORS } from '@constants/messages';
```

## When Adding Endpoints
1. Create/update route in `routes/`
2. Add controller method
3. Add service method
4. Update Swagger docs

## Swagger Example
```typescript
/**
 * @swagger
 * /api/auth/send-otp:
 *   post:
 *     summary: Send OTP for verification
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
 */
```
