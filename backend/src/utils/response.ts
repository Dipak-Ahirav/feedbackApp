import { Response } from 'express';

type Meta = Record<string, unknown> | undefined;

export const sendData = (res: Response, data: unknown, status = 200) => {
  res.status(status).json({ data });
};

export const sendMeta = (res: Response, data: unknown, meta?: Meta, status = 200) => {
  if (meta) {
    res.status(status).json({ data, meta });
    return;
  }

  res.status(status).json({ data });
};