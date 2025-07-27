import { Invitation } from 'src/entities';
import { BaseResponse } from './base.responses';

export interface RespondToInvitationResponse extends BaseResponse {
	invitation?: Pick<Invitation, 'id' | 'status' | 'respondedAtUtc'>;
}
