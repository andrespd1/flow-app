import { Application } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import { requestLogger } from '@middleware/requestLogger';
import { errorHandler, notFoundHandler } from '@middleware/errorHandler';

export const setupMiddleware = (app: Application): void => {
  app.use(helmet());
  
  app.use(cors({
    origin: process.env.CORS_ORIGIN ?? '*',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  }));
  
  app.use(compression());
  
  app.use(rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: 'Too many requests from this IP, please try again later.'
  }));
  
  app.use(requestLogger);
};

export const setupErrorHandling = (app: Application): void => {
  app.use(notFoundHandler);
  app.use(errorHandler);
};
