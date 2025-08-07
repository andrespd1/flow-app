import { NotificationType } from '../enums';

export interface NotificationSetting {
  id: string;
  userId: string;
  notificationType: NotificationType;
  enabled: boolean;
  createdAtUtc: string;
  updatedAtUtc: string;
}