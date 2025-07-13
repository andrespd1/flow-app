import { Request, Response, NextFunction } from 'express';
import logger from '@config/logger';
import { OPERATION_ERRORS } from '@constants/messages';

export interface CustomError extends Error {
	statusCode?: number;
	isOperational?: boolean;
}

export const errorHandler = (
	err: CustomError,
	_req: Request,
	res: Response,
	_next: NextFunction,
): void => {
	const statusCode = err.statusCode ?? 500;
	const message = err.message || 'Internal Server Error';

	logger.error(`Error ${statusCode}: ${message}`, {
		stack: err.stack,
		isOperational: err.isOperational,
	});

	if (process.env.CURRENT_ENV === 'production') {
		res.status(statusCode).json({
			error: statusCode >= 500 ? OPERATION_ERRORS.INTERNAL_SERVER_ERROR : message,
			timestamp: new Date().toISOString(),
		});
	} else {
		res.status(statusCode).json({
			error: message,
			stack: err.stack,
			timestamp: new Date().toISOString(),
		});
	}
};

export const notFoundHandler = (_req: Request, res: Response): void => {
	res.status(404).json({
		error: OPERATION_ERRORS.RESOURCE_NOT_FOUND,
		timestamp: new Date().toISOString(),
	});
};

export const createError = (
	message: string,
	statusCode: number = 500,
): CustomError => {
	const error = new Error(message) as CustomError;
	error.statusCode = statusCode;
	error.isOperational = true;
	return error;
};
