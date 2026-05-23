import { Request, Response, NextFunction } from 'express';
import { z, ZodError } from 'zod';

// Define access request schema with strict schema rules (no extra parameters allowed)
export const requestAccessSchema = z.object({
  name: z
    .string({
      required_error: 'Name is required.',
      invalid_type_error: 'Name must be a string.',
    })
    .trim()
    .min(1, 'Name cannot be empty.'),
  email: z
    .string({
      required_error: 'Email is required.',
      invalid_type_error: 'Email must be a string.',
    })
    .trim()
    .min(1, 'Email cannot be empty.')
    .email('Please provide a valid email address.'),
  company: z
    .string({
      invalid_type_error: 'Company must be a string.',
    })
    .trim()
    .optional(),
  reason: z
    .string({
      invalid_type_error: 'Reason must be a string.',
    })
    .trim()
    .optional(),
}).strict({
  message: 'Invalid payload: Unrecognized fields in request body.',
});

/**
 * Express middleware to validate request payload against Zod schema.
 * Replaces req.body with the sanitized and trimmed version from Zod parsing.
 */
export const validateAccessRequest = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  try {
    if (!req.body || Object.keys(req.body).length === 0) {
      res.status(400).json({
        success: false,
        message: 'Invalid payload: Request body is empty or missing.',
      });
      return;
    }

    const validatedBody = requestAccessSchema.parse(req.body);
    // Bind sanitized, trimmed body back to request
    req.body = validatedBody;
    next();
  } catch (error) {
    if (error instanceof ZodError) {
      // Map Zod errors to readable messages
      const errorDetails = error.errors.map((err) => ({
        field: err.path.join('.'),
        message: err.message,
      }));

      res.status(400).json({
        success: false,
        message: 'Validation failed.',
        errors: errorDetails,
      });
      return;
    }
    next(error);
  }
};
