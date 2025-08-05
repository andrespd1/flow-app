import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import logger from '@config/logger';
import { prisma } from '@config/db-client';
import { AUTH_ERRORS } from '@constants/messages';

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

export const authenticateToken = async (
	req: AuthenticatedRequest,
	res: Response,
	next: NextFunction,
): Promise<void> => {
	const authHeader = req.headers['authorization'];
	const token = authHeader?.split(' ')[1];

	if (!token) {
		res.status(401).json({
			success: false,
			error: AUTH_ERRORS.TOKEN_REQUIRED,
		});
		return;
	}

	try {
		const decoded = jwt.verify(token, JWT_SECRET) as {
			userId: string;
			phoneNumber: string;
		};

		// Check if token is blacklisted
		const blacklistedToken = await prisma.blacklistedToken.findUnique({
			where: { token },
			select: { id: true },
		});

		if (blacklistedToken) {
			logger.info('Blacklisted token attempted to authenticate', {
				userId: decoded.userId,
				tokenId: blacklistedToken.id,
			});
			res.status(401).json({
				success: false,
				error: AUTH_ERRORS.TOKEN_REVOKED,
			});
			return;
		}

		// Check if user exists and is not deleted
		const user = await prisma.user.findUnique({
			where: { id: decoded.userId },
			select: { id: true, deletedAtUtc: true },
		});

		if (!user) {
			res.status(401).json({
				success: false,
				error: AUTH_ERRORS.USER_NOT_FOUND,
			});
			return;
		}

		if (user.deletedAtUtc) {
			res.status(401).json({
				success: false,
				error: AUTH_ERRORS.ACCOUNT_DELETED,
			});
			return;
		}

		req.user = decoded;
		next();
	} catch (error: any) {
		logger.error('Authentication failed', {
			error: error.message,
			tokenPresent: !!token,
		});

		res.status(403).json({
			success: false,
			error: AUTH_ERRORS.TOKEN_INVALID,
		});
	}
};
