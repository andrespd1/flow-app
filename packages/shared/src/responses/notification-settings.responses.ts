import { BaseResponse } from './base.responses';
import { NotificationSetting } from '../entities';

export interface NotificationSettingsResponse extends BaseResponse {
  settings?: NotificationSetting[];
}