import { Response, NextFunction } from 'express';
import { locationService } from '@services/locationService';
import type { AuthenticatedRequest } from '@middleware/authMiddleware';
import type { LocationAutocompleteRequestBody } from '@flow/shared/requests';
import { AUTH_ERRORS, LOCATION_ERRORS } from '@constants/messages';

export class LocationController {
	static async getAutocomplete(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
		try {
			const requestData = req.body as LocationAutocompleteRequestBody;

			if (!req.user) {
				res.status(401).json({
					success: false,
					error: AUTH_ERRORS.USER_NOT_AUTHENTICATED,
				});
				return;
			}

			// Validate required fields
			if (!requestData.input) {
				res.status(400).json({
					success: false,
					error: LOCATION_ERRORS.INPUT_REQUIRED,
				});
				return;
			}

			// Validate coordinates: both must be provided together or both omitted
			const hasLatitude = typeof requestData.latitude === 'number';
			const hasLongitude = typeof requestData.longitude === 'number';

			if (hasLatitude !== hasLongitude) {
				res.status(400).json({
					success: false,
					error: LOCATION_ERRORS.COORDINATES_MUST_BE_PROVIDED_TOGETHER,
				});
				return;
			}

			if (!requestData.languageCode) {
				res.status(400).json({
					success: false,
					error: LOCATION_ERRORS.LANGUAGE_CODE_REQUIRED,
				});
				return;
			}

			const result = await locationService.getPlaceAutocomplete(requestData);

			if (result.success) {
				res.status(200).json(result);
			} else {
				res.status(400).json(result);
			}
		} catch (error) {
			next(error);
		}
	}

	static async getPlaceDetails(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
		try {
			const { placeId } = req.params;

			if (!req.user) {
				res.status(401).json({
					success: false,
					error: AUTH_ERRORS.USER_NOT_AUTHENTICATED,
				});
				return;
			}

			// Validate required fields
			if (!placeId || placeId.trim().length === 0) {
				res.status(400).json({
					success: false,
					error: LOCATION_ERRORS.PLACE_ID_REQUIRED,
				});
				return;
			}

			const result = await locationService.getPlaceDetails(placeId);

			if (result.success) {
				res.status(200).json(result);
			} else {
				res.status(404).json(result);
			}
		} catch (error) {
			next(error);
		}
	}
}
