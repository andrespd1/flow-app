import { Server } from 'http';
import logger from '@config/logger';
import { prisma } from '@config/db-client';

type ShutdownCallback = () => void | Promise<void>;

export const setupGracefulShutdown = (server: Server, onShutdown?: ShutdownCallback): void => {
  const shutdown = async (signal: string) => {
    logger.info(`Received ${signal}. Starting graceful shutdown...`);
    
    // Call the custom shutdown callback first (e.g., stop cron jobs)
    if (onShutdown) {
      try {
        await onShutdown();
        logger.info('Custom shutdown callback completed');
      } catch (error) {
        logger.error('Error in custom shutdown callback:', error);
      }
    }
    
    try {
      await prisma.$disconnect();
      logger.info('Database disconnected successfully');
    } catch (error) {
      logger.error('Error disconnecting from database:', error);
    }
    
    server.close((err) => {
      if (err) {
        logger.error('Error during server shutdown:', err);
        process.exit(1);
      }
      
      logger.info('Server closed successfully');
      process.exit(0);
    });
    
    setTimeout(() => {
      logger.error('Forceful shutdown after timeout');
      process.exit(1);
    }, 10000);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
  
  process.on('uncaughtException', (err) => {
    logger.error('Uncaught Exception:', err);
    shutdown('uncaughtException');
  });
  
  process.on('unhandledRejection', (reason, promise) => {
    logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
    shutdown('unhandledRejection');
  });
};