import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import logger from '@config/logger';

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
	throw new Error('JWT_SECRET environment variable is required');
}

export interface AuthenticatedRequest extends Request {
	user?: {
		userId: string;
		phoneNumber: string;
	};
}

export const authenticateToken = (
	req: AuthenticatedRequest,
	res: Response,
	next: NextFunction,
): void => {
	const authHeader = req.headers['authorization'];
	const token = authHeader?.split(' ')[1];

	if (!token) {
		res.status(401).json({
			success: false,
			error: 'Access token required',
		});
		return;
	}

	try {
		const decoded = jwt.verify(token, JWT_SECRET) as {
			userId: string;
			phoneNumber: string;
		};
		req.user = decoded;
		next();
	} catch (error: any) {
		logger.error('JWT verification failed', {
			error: error.message,
			tokenPresent: !!token,
		});

		res.status(403).json({
			success: false,
			error: 'Invalid or expired token',
		});
	}
};
