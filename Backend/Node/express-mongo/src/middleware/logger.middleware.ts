import { Request, Response, NextFunction } from 'express';
import logger from '@/utils/logger';

/**
 * Logger middleware to log HTTP requests and responses
 * Logs method, URL, status code, duration, and IP address
 */
export const loggerMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const start = Date.now();

  // Capture the original end function
  const originalEnd = res.end;

  // Override the end function to log after response is sent
  res.end = function (chunk?: any, encoding?: any, callback?: any): any {
    // Calculate request duration
    const duration = Date.now() - start;

    // Build log object with structured data
    const logData = {
      method: req.method,
      url: req.originalUrl || req.url,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      durationMs: duration,
      ip: req.ip || req.socket.remoteAddress || req.connection.remoteAddress,
      userAgent: req.get('user-agent') || 'Unknown',
      // Optional additional fields you might want to log
      // userId: (req as any).user?.id || (req as any).userId,
      // contentType: req.get("content-type"),
      // contentLength: req.get("content-length") || "0",
    };

    // Log with different levels based on status code
    if (res.statusCode >= 500) {
      // Server errors
      logger.error(
        logData,
        `HTTP ${req.method} ${req.url} - ${res.statusCode}`,
      );
    } else if (res.statusCode >= 400) {
      // Client errors
      logger.warn(logData, `HTTP ${req.method} ${req.url} - ${res.statusCode}`);
    } else if (res.statusCode >= 300) {
      // Redirects
      logger.info(logData, `HTTP ${req.method} ${req.url} - ${res.statusCode}`);
    } else {
      // Successful responses (2xx)
      logger.info(logData, `HTTP ${req.method} ${req.url} - ${res.statusCode}`);
    }

    // Call the original end function
    return originalEnd.call(this, chunk, encoding, callback);
  };

  next();
};

export default loggerMiddleware;
