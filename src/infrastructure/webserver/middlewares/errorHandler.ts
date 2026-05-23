import { Request, Response, NextFunction } from 'express';

export const errorHandler = (
  error: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  // Log the complete error stack trace internally for developers
  if (process.env.NODE_ENV !== 'test') {
  console.error('💥 Unhandled Application Error:', error);
}

  // Mongoose unique key duplicate error code
  if ((error as any).code === 11000) {
    res.status(409).json({
      success: false,
      message: 'Access request already submitted.',
    });
    return;
  }

  // Syntactic/parsing errors in JSON payloads
  if (error instanceof SyntaxError && 'status' in error && error.status === 400) {
    res.status(400).json({
      success: false,
      message: 'Invalid JSON payload in request body.',
    });
    return;
  }

  // Default fallback for unexpected internal server errors
  res.status(500).json({
    success: false,
    message: 'An unexpected server error occurred.',
  });
};
