import { Request, Response, NextFunction } from 'express';
import { httpResponse } from '@/utils/http-response';
import logger from '@/utils/logger';

/**
 * Global error handler middleware
 * Catches all errors thrown in the application
 */
export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  // @ts-ignore
  next: NextFunction,
) => {
  // Log the error using your custom logger
  const errorLog = {
    method: req.method,
    path: req.path,
    body: req.body,
    params: req.params,
    query: req.query,
    userId: (req as any).user?.id || (req as any).userId, // Optional: log user if available
    ip: req.ip || req.connection.remoteAddress,
    userAgent: req.get('User-Agent'),
    error: {
      message: err.message,
      stack: err.stack,
      name: err.name,
      code: err.code,
    },
  };

  // Different log levels based on error type
  if (err.statusCode && err.statusCode < 500) {
    // Client errors (4xx)
    logger.warn(errorLog, 'Client error occurred');
  } else {
    // Server errors (5xx) and unhandled errors
    logger.error(errorLog, 'Server error occurred');
  }

  // Handle JSON parsing errors from body-parser
  if (err instanceof SyntaxError && 'body' in err) {
    logger.warn(
      { ...errorLog, type: 'JSON_PARSE_ERROR' },
      'Invalid JSON format',
    );
    return httpResponse.badRequest(res, 'Invalid JSON format in request body', {
      error: 'Please check your JSON syntax and try again',
      details: err.message,
    });
  }

  // Handle other validation errors
  if (err.name === 'ValidationError') {
    logger.warn({ ...errorLog, type: 'VALIDATION_ERROR' }, 'Validation error');
    return httpResponse.badRequest(res, 'Validation error', {
      error: err.message,
    });
  }

  // Handle MongoDB duplicate key errors
  if (err.code === 11000) {
    logger.warn(
      { ...errorLog, type: 'DUPLICATE_KEY_ERROR' },
      'Duplicate entry',
    );
    return httpResponse.badRequest(res, 'Duplicate entry', {
      error: 'A record with this information already exists',
    });
  }

  // Handle unauthorized errors
  if (err.name === 'UnauthorizedError') {
    logger.warn(
      { ...errorLog, type: 'UNAUTHORIZED_ERROR' },
      'Unauthorized access',
    );
    return res.status(401).json({
      success: false,
      message: 'Unauthorized',
      error: err.message,
    });
  }

  // Handle custom application errors with status codes
  if (err.statusCode && err.statusCode < 500) {
    logger.warn(
      { ...errorLog, type: 'APPLICATION_ERROR' },
      'Application error',
    );
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.details && { details: err.details }),
    });
  }

  // Default to 500 server error for unexpected errors
  logger.fatal(
    { ...errorLog, type: 'UNHANDLED_ERROR' },
    'Unhandled server error',
  );
  return httpResponse.internalServerError(
    res,
    'An unexpected error occurred. Please try again later.',
  );
};

/**
 * 404 Not Found handler
 * Should be registered after all routes
 */
export const notFoundHandler = (
  req: Request,
  res: Response,
  _next: NextFunction,
) => {
  // Log 404 errors as warnings
  logger.warn(
    {
      method: req.method,
      path: req.path,
      ip: req.ip || req.connection.remoteAddress,
      userAgent: req.get('User-Agent'),
      type: 'NOT_FOUND',
    },
    `Route ${req.method} ${req.path} not found`,
  );

  httpResponse.notFound(res, `Route ${req.method} ${req.path} not found`);
};
