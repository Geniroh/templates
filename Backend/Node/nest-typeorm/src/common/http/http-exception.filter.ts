import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { HttpErrorType } from './http-error-type';
import { Response, Request } from 'express';
import { ErrorType } from '../enums';

interface ExceptionResponse {
  errorType?: ErrorType | string;
  message?: string | string[] | Record<string, any>;
  errors?: Record<string, any>;
  status?: boolean;
}

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    // Handle non-HTTP exceptions (TypeORM, database, etc.)
    if (!(exception instanceof HttpException)) {
      const status = HttpStatus.INTERNAL_SERVER_ERROR;
      const message =
        exception instanceof Error
          ? exception.message
          : 'Internal server error';

      this.logger.error(
        `Unhandled Exception: ${message}`,
        exception instanceof Error ? exception.stack : String(exception),
        `${request.method} ${request.url}`,
      );

      const errorResponse = {
        statusCode: status,
        errorType: HttpErrorType[status] || 'INTERNAL_SERVER_ERROR',
        message:
          process.env.NODE_ENV === 'production'
            ? 'Internal server error'
            : message,
        timestamp: new Date().toISOString(),
        path: request.url,
      };

      return response.status(status).json(errorResponse);
    }

    // Handle HttpException
    const status = exception.getStatus();
    const exceptionResponse = exception.getResponse();

    // Handle different response types (string or object)
    let errorType: ErrorType | string;
    let message: string | string[] | Record<string, any>;
    let errors: Record<string, any> | undefined;

    if (typeof exceptionResponse === 'string') {
      // Simple string response
      message = exceptionResponse;
      errorType = HttpErrorType[status] || 'UNEXPECTED_ERROR';
    } else {
      // Object response
      const responseObj = exceptionResponse as ExceptionResponse;
      errorType = responseObj.errorType;
      message = responseObj.message || exception.message;
      errors = responseObj.errors;

      // If no errorType provided, try to get from status code
      if (!errorType) {
        errorType = HttpErrorType[status] || 'UNEXPECTED_ERROR';
      }

      // Handle validation errors structure from validation.config.ts
      if (responseObj.errors && !message) {
        message = 'Validation failed';
      }
    }

    // Log error for debugging (excluding client errors 4xx)
    if (status >= HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error(
        `HTTP ${status} Error: ${exception.message}`,
        exception.stack,
        `${request.method} ${request.url}`,
      );
    } else {
      this.logger.warn(
        `HTTP ${status} Error: ${message}`,
        `${request.method} ${request.url}`,
      );
    }

    const errorResponse: any = {
      statusCode: status,
      errorType,
      message,
      timestamp: new Date().toISOString(),
      path: request.url,
    };

    // Include errors object if present (for validation errors)
    if (errors) {
      errorResponse.errors = errors;
    }

    response.status(status).json(errorResponse);
  }
}
