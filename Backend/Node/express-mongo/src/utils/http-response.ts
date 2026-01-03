import { Response, Request } from 'express';
import logger from '@/utils/logger';
import { DateUtil } from '@/utils/date.util';

enum HttpStatus {
  SUCCESS = 200,
  CREATED = 201,
  ACCEPTED = 202,
  NO_CONTENT = 204,
  BAD_REQUEST = 400,
  UNAUTHORIZED = 401,
  FORBIDDEN = 403,
  NOT_FOUND = 404,
  CONFLICT = 409,
  UNPROCESSABLE_ENTITY = 422,
  TOO_MANY_REQUESTS = 429,
  INTERNAL_ERROR = 500,
  SERVICE_UNAVAILABLE = 503,
}

enum HttpResponseMessages {
  SUCCESS = 'Success',
  CREATED = 'Created',
  ACCEPTED = 'Request accepted',
  NO_CONTENT = 'No content',
  BAD_REQUEST = 'Invalid request. Please check your input',
  UNAUTHORIZED = 'Unauthorized access. Please provide valid credentials',
  FORBIDDEN = 'Access denied. You do not have permission to perform this action',
  NOT_FOUND = 'Resource not found',
  CONFLICT = 'Resource conflict',
  UNPROCESSABLE_ENTITY = 'Validation failed',
  TOO_MANY_REQUESTS = 'Too many requests',
  INTERNAL_ERROR = 'An unexpected error occurred. Please try again later',
  SERVICE_UNAVAILABLE = 'Service temporarily unavailable',
  INVALID_ARGUMENT = 'Invalid argument provided',
}

interface HttpResponseOptions {
  requestId?: string;
  timestamp?: Date;
  includeTimestamp?: boolean;
  metadata?: Record<string, any>;
}

interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

class HttpResponse {
  private static getRequestId(req?: Request): string {
    return (req?.headers['x-request-id'] as string) || '';
  }

  private static setDefaultHeaders(res: Response, requestId?: string) {
    res.set('X-Request-Id', requestId || this.getRequestId(res.req));
    res.set('X-Response-Time', Date.now().toString());
  }

  private static logResponse(
    level: 'info' | 'warn' | 'error',
    message: string,
    data: Record<string, any> = {},
  ) {
    const logData = {
      ...data,
      timestamp: DateUtil.now(),
    };

    if (level === 'info') {
      logger.info(logData, message);
    } else if (level === 'warn') {
      logger.warn(logData, message);
    } else {
      logger.error(logData, message);
    }
  }

  private static buildResponse(
    success: boolean,
    message: string,
    data?: any,
    pagination?: PaginationInfo,
    errors?: any,
    options?: HttpResponseOptions,
  ) {
    const response: any = {
      success,
      message,
    };

    if (data !== undefined) {
      response.data = data;
    }

    if (pagination) {
      response.pagination = pagination;
    }

    if (errors !== undefined) {
      response.errors = errors;
    }

    if (options?.metadata) {
      response.metadata = options.metadata;
    }

    return response;
  }

  static ok(
    res: Response,
    message: string = HttpResponseMessages.SUCCESS,
    data?: any,
    pagination?: PaginationInfo,
    options?: HttpResponseOptions,
  ) {
    const requestId = options?.requestId || this.getRequestId(res.req);
    this.setDefaultHeaders(res, requestId);

    // Log successful response (optional - can be verbose)
    if (process.env.LOG_LEVEL === 'debug') {
      this.logResponse('info', `HTTP 200: ${message}`, {
        statusCode: 200,
        method: res.req?.method,
        path: res.req?.path,
        requestId,
        responseSize: JSON.stringify(data)?.length || 0,
      });
    }

    return res.status(HttpStatus.SUCCESS).json(
      this.buildResponse(true, message, data, pagination, undefined, {
        ...options,
        requestId,
      }),
    );
  }

  static created(
    res: Response,
    message: string = HttpResponseMessages.CREATED,
    data?: any,
    options?: HttpResponseOptions,
  ) {
    const requestId = options?.requestId || this.getRequestId(res.req);
    this.setDefaultHeaders(res, requestId);

    this.logResponse('info', `HTTP 201: ${message}`, {
      statusCode: 201,
      method: res.req?.method,
      path: res.req?.path,
      requestId,
    });

    return res.status(HttpStatus.CREATED).json(
      this.buildResponse(true, message, data, undefined, undefined, {
        ...options,
        requestId,
      }),
    );
  }

  static accepted(
    res: Response,
    message: string = HttpResponseMessages.ACCEPTED,
    data?: any,
    options?: HttpResponseOptions,
  ) {
    const requestId = options?.requestId || this.getRequestId(res.req);
    this.setDefaultHeaders(res, requestId);

    return res.status(HttpStatus.ACCEPTED).json(
      this.buildResponse(true, message, data, undefined, undefined, {
        ...options,
        requestId,
      }),
    );
  }

  static noContent(res: Response, options?: HttpResponseOptions) {
    const requestId = options?.requestId || this.getRequestId(res.req);
    this.setDefaultHeaders(res, requestId);

    return res.status(HttpStatus.NO_CONTENT).send();
  }

  static badRequest(
    res: Response,
    message: string = HttpResponseMessages.BAD_REQUEST,
    errors?: any,
    options?: HttpResponseOptions,
  ) {
    const requestId = options?.requestId || this.getRequestId(res.req);
    this.setDefaultHeaders(res, requestId);

    this.logResponse('warn', `HTTP 400: ${message}`, {
      statusCode: 400,
      method: res.req?.method,
      path: res.req?.path,
      requestId,
      errors,
    });

    return res.status(HttpStatus.BAD_REQUEST).json(
      this.buildResponse(false, message, undefined, undefined, errors, {
        ...options,
        requestId,
      }),
    );
  }

  static unauthorized(
    res: Response,
    message: string = HttpResponseMessages.UNAUTHORIZED,
    options?: HttpResponseOptions,
  ) {
    const requestId = options?.requestId || this.getRequestId(res.req);
    this.setDefaultHeaders(res, requestId);

    this.logResponse('warn', `HTTP 401: ${message}`, {
      statusCode: 401,
      method: res.req?.method,
      path: res.req?.path,
      requestId,
      ip: res.req?.ip,
      userAgent: res.req?.get('user-agent'),
    });

    return res.status(HttpStatus.UNAUTHORIZED).json(
      this.buildResponse(false, message, undefined, undefined, undefined, {
        ...options,
        requestId,
      }),
    );
  }

  static forbidden(
    res: Response,
    message: string = HttpResponseMessages.FORBIDDEN,
    options?: HttpResponseOptions,
  ) {
    const requestId = options?.requestId || this.getRequestId(res.req);
    this.setDefaultHeaders(res, requestId);

    this.logResponse('warn', `HTTP 403: ${message}`, {
      statusCode: 403,
      method: res.req?.method,
      path: res.req?.path,
      requestId,
      userId: (res.req as any)?.user?.id,
      ip: res.req?.ip,
    });

    return res.status(HttpStatus.FORBIDDEN).json(
      this.buildResponse(false, message, undefined, undefined, undefined, {
        ...options,
        requestId,
      }),
    );
  }

  static notFound(
    res: Response,
    message: string = HttpResponseMessages.NOT_FOUND,
    options?: HttpResponseOptions,
  ) {
    const requestId = options?.requestId || this.getRequestId(res.req);
    this.setDefaultHeaders(res, requestId);

    this.logResponse('warn', `HTTP 404: ${message}`, {
      statusCode: 404,
      method: res.req?.method,
      path: res.req?.path,
      requestId,
    });

    return res.status(HttpStatus.NOT_FOUND).json(
      this.buildResponse(false, message, undefined, undefined, undefined, {
        ...options,
        requestId,
      }),
    );
  }

  static conflict(
    res: Response,
    message: string = HttpResponseMessages.CONFLICT,
    errors?: any,
    options?: HttpResponseOptions,
  ) {
    const requestId = options?.requestId || this.getRequestId(res.req);
    this.setDefaultHeaders(res, requestId);

    this.logResponse('warn', `HTTP 409: ${message}`, {
      statusCode: 409,
      method: res.req?.method,
      path: res.req?.path,
      requestId,
      errors,
    });

    return res.status(HttpStatus.CONFLICT).json(
      this.buildResponse(false, message, undefined, undefined, errors, {
        ...options,
        requestId,
      }),
    );
  }

  static unprocessableEntity(
    res: Response,
    message: string = HttpResponseMessages.UNPROCESSABLE_ENTITY,
    errors?: any,
    options?: HttpResponseOptions,
  ) {
    const requestId = options?.requestId || this.getRequestId(res.req);
    this.setDefaultHeaders(res, requestId);

    this.logResponse('warn', `HTTP 422: ${message}`, {
      statusCode: 422,
      method: res.req?.method,
      path: res.req?.path,
      requestId,
      errors,
    });

    return res.status(HttpStatus.UNPROCESSABLE_ENTITY).json(
      this.buildResponse(false, message, undefined, undefined, errors, {
        ...options,
        requestId,
      }),
    );
  }

  static tooManyRequests(
    res: Response,
    message: string = HttpResponseMessages.TOO_MANY_REQUESTS,
    retryAfter?: number,
    options?: HttpResponseOptions,
  ) {
    const requestId = options?.requestId || this.getRequestId(res.req);
    this.setDefaultHeaders(res, requestId);

    if (retryAfter) {
      res.set('Retry-After', retryAfter.toString());
    }

    this.logResponse('warn', `HTTP 429: ${message}`, {
      statusCode: 429,
      method: res.req?.method,
      path: res.req?.path,
      requestId,
      ip: res.req?.ip,
      retryAfter,
    });

    const response = this.buildResponse(
      false,
      message,
      undefined,
      undefined,
      undefined,
      {
        ...options,
        requestId,
      },
    );

    if (retryAfter) {
      response.retryAfter = retryAfter;
    }

    return res.status(HttpStatus.TOO_MANY_REQUESTS).json(response);
  }

  static internalServerError(
    res: Response,
    message: string = HttpResponseMessages.INTERNAL_ERROR,
    errorDetails?: any,
    options?: HttpResponseOptions,
  ) {
    const requestId = options?.requestId || this.getRequestId(res.req);
    this.setDefaultHeaders(res, requestId);

    // Include error ID for tracking
    const errorId = options?.metadata?.errorId || `ERR_${Date.now()}`;

    this.logResponse('error', `HTTP 500: ${message}`, {
      statusCode: 500,
      method: res.req?.method,
      path: res.req?.path,
      requestId,
      errorId,
      errorDetails,
      userId: (res.req as any)?.user?.id,
    });

    return res.status(HttpStatus.INTERNAL_ERROR).json(
      this.buildResponse(false, message, undefined, undefined, undefined, {
        ...options,
        requestId,
        metadata: {
          ...options?.metadata,
          errorId,
          // Only include error details in development/staging
          ...(process.env.NODE_ENV !== 'production' &&
            errorDetails && { errorDetails }),
        },
      }),
    );
  }

  static serviceUnavailable(
    res: Response,
    message: string = HttpResponseMessages.SERVICE_UNAVAILABLE,
    retryAfter?: number,
    options?: HttpResponseOptions,
  ) {
    const requestId = options?.requestId || this.getRequestId(res.req);
    this.setDefaultHeaders(res, requestId);

    if (retryAfter) {
      res.set('Retry-After', retryAfter.toString());
    }

    this.logResponse('error', `HTTP 503: ${message}`, {
      statusCode: 503,
      method: res.req?.method,
      path: res.req?.path,
      requestId,
      retryAfter,
    });

    const response = this.buildResponse(
      false,
      message,
      undefined,
      undefined,
      undefined,
      {
        ...options,
        requestId,
      },
    );

    if (retryAfter) {
      response.retryAfter = retryAfter;
    }

    return res.status(HttpStatus.SERVICE_UNAVAILABLE).json(response);
  }

  static invalidArgument(
    res: Response,
    message: string = HttpResponseMessages.INVALID_ARGUMENT,
    errors?: any,
    options?: HttpResponseOptions,
  ) {
    return this.badRequest(res, message, errors, options);
  }
}

export default HttpResponse;
export const httpResponse = HttpResponse;
export { HttpStatus, HttpResponseMessages };
export type { HttpResponseOptions, PaginationInfo };
