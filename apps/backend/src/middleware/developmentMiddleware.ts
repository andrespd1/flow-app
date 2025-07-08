import { Request, Response, NextFunction } from 'express';

export const developmentOnly = (req: Request, res: Response, next: NextFunction): void => {
	if (process.env.NODE_ENV !== 'development') {
		res.status(403).json({
			success: false,
			error: 'Unable to use this endpoint',
		});
		return;
	}
	
	next();
};