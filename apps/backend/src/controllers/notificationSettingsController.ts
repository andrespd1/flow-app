import { Request, Response, NextFunction } from 'express';
import { notificationSettingsService } from '@services/notificationSettingsService';
import type { UpdateNotificationSettingsRequestBody } from '@flow/shared/requests';
import type { AuthenticatedRequest } from '@middleware/authMiddleware';

export class NotificationSettingsController {
  static async getNotificationSettings(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json({
          success: false,
          error: 'User not authenticated',
        });
        return;
      }

      const result = await notificationSettingsService.getNotificationSettings(userId);

      if (result.success) {
        res.status(200).json(result);
      } else {
        res.status(400).json(result);
      }
    } catch (error) {
      next(error);
    }
  }

  static async initializeNotificationSettings(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json({
          success: false,
          error: 'User not authenticated',
        });
        return;
      }

      const result = await notificationSettingsService.initializeNotificationSettings(userId);

      if (result.success) {
        res.status(201).json(result);
      } else {
        res.status(400).json(result);
      }
    } catch (error) {
      next(error);
    }
  }

  static async updateNotificationSettings(
    req: Request<{}, {}, UpdateNotificationSettingsRequestBody>,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const userId = (req as AuthenticatedRequest).user?.userId;
      const updateData = req.body;

      if (!userId) {
        res.status(401).json({
          success: false,
          error: 'User not authenticated',
        });
        return;
      }

      const result = await notificationSettingsService.updateNotificationSettings(
        userId,
        updateData,
      );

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