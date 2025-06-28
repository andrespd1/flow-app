import { Request, Response, NextFunction } from 'express';
import { photoPromptsService } from '@services/photoPromptsService';
import logger from '@config/logger';
import type { AuthenticatedRequest } from '@middleware/authMiddleware';
import type { GeneratePromptsRequest } from '@flow/shared';

export class PhotoPromptsController {
	static async generatePrompts(
		req: AuthenticatedRequest,
		res: Response,
		next: NextFunction,
	): Promise<void> {
		try {
			logger.info('Photo prompts generation request received', {
				userId: req.user?.userId,
				requestBody: req.body,
			});

			const { promptId, variables }: GeneratePromptsRequest = req.body;

			if (!promptId) {
				logger.warn('Photo prompts request missing promptId', { userId: req.user?.userId });
				res.status(400).json({
					success: false,
					error: 'Prompt ID is required',
				});
				return;
			}

			if (!variables) {
				logger.warn('Photo prompts request missing variables', { 
					userId: req.user?.userId, 
					promptId 
				});
				res.status(400).json({
					success: false,
					error: 'Variables are required',
				});
				return;
			}

			// Dynamic validation - handle description as optional
			const allFields = Object.keys(variables) as Array<keyof typeof variables>;
			const missingFields = allFields.filter(field => !variables[field]);
			
			// If description is missing, set it to empty string
			if (missingFields.includes('description')) {
				variables.description = '';
				logger.info('Description field missing, setting to empty string', {
					userId: req.user?.userId,
					promptId,
				});
			}
			
			// Check for other missing required fields
			const otherMissingFields = missingFields.filter(field => field !== 'description');
			
			if (otherMissingFields.length > 0) {
				logger.warn('Photo prompts request missing required fields', {
					userId: req.user?.userId,
					promptId,
					missingFields: otherMissingFields,
					providedFields: Object.keys(variables),
				});
				res.status(400).json({
					success: false,
					error: `Missing required fields: ${otherMissingFields.join(', ')}`,
				});
				return;
			}

			logger.info('Calling photo prompts service', {
				userId: req.user?.userId,
				promptId,
				variableKeys: Object.keys(variables),
			});

			const result = await photoPromptsService.generatePhotoPrompts({
				promptId,
				variables,
			});

			if (result.success) {
				logger.info('Photo prompts generated successfully', {
					userId: req.user?.userId,
					promptId,
					perspectivesCount: result.perspectives?.length,
				});
				res.status(200).json(result);
			} else {
				logger.error('Photo prompts generation failed', {
					userId: req.user?.userId,
					promptId,
					error: result.error,
				});
				res.status(400).json(result);
			}
		} catch (error: any) {
			logger.error('Unexpected error in photo prompts controller', {
				userId: req.user?.userId,
				error: error.message,
				stack: error.stack,
			});
			next(error);
		}
	}
}