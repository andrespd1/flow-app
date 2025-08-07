import { NotificationType } from '../enums';

export interface UpdateNotificationSettingsRequestBody {
  settings: Array<{
    notificationType: NotificationType;
    enabled: boolean;
  }>;
}