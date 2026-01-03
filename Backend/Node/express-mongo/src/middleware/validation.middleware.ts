import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
import { httpResponse } from '../utils/http-response';

/**
 * Validation target types
 */
export type ValidationType = 'body' | 'params' | 'query';

/**
 * Validation middleware factory
 * @param schema - Joi validation schema
 * @param type - Type of request data to validate (body, params, or query)
 * @returns Express middleware function
 */
export const validate = (
  schema: Joi.ObjectSchema,
  type: ValidationType = 'body',
) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const dataToValidate =
      type === 'body' ? req.body : type === 'params' ? req.params : req.query;

    // Validate the data against the schema
    const { error, value } = schema.validate(dataToValidate, {
      abortEarly: false, // Collect all errors, not just the first one
      stripUnknown: true,
      convert: true, // Convert types (e.g., string to number)
    });

    // If validation fails, return error response
    if (error) {
      const errorMessages = error.details.map((detail) => ({
        field: detail.path.join('.'),
        message: detail.message,
      }));

      httpResponse.badRequest(res, errorMessages[0].message, {
        errors: errorMessages,
      });
      return;
    }

    // Replace the original data with validated and sanitized data
    if (type === 'body') {
      req.body = value;
    } else if (type === 'params') {
      req.params = value;
    } else {
      req.query = value;
    }

    next();
  };
};

/**
 * Convenience functions for different validation types
 */
export const validateBody = (schema: Joi.ObjectSchema) =>
  validate(schema, 'body');
export const validateParams = (schema: Joi.ObjectSchema) =>
  validate(schema, 'params');
export const validateQuery = (schema: Joi.ObjectSchema) =>
  validate(schema, 'query');
