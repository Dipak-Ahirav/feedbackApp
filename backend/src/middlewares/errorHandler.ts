import { Request, Response, NextFunction } from 'express';

type HttpErrorLike = Error & { status?: number };

export const notFoundHandler = (_req: Request, res: Response, _next: NextFunction) => {
  res.status(404).json({ data: null, error: { message: 'Not Found' } });
};

export const errorHandler = (err: HttpErrorLike, _req: Request, res: Response, _next: NextFunction) => {
  const status = typeof err.status === 'number' ? err.status : 500;
  const message = err.message || 'Internal Server Error';

  // eslint-disable-next-line no-console
  console.error(err);
  res.status(status).json({ data: null, error: { message } });
};