import { Request, Response, NextFunction } from 'express';
import { OPERATION_ERRORS } from '@constants/messages';

export const developmentOnly = (req: Request, res: Response, next: NextFunction): void => {
	if (process.env.NODE_ENV !== 'development') {
		res.status(403).json({
			success: false,
			error: OPERATION_ERRORS.UNABLE_TO_USE_ENDPOINT,
		});
		return;
	}
	
	next();
};