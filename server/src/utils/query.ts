import { Request } from 'express';

export const qs = (req: Request, key: string): string | undefined => {
  const val = req.query[key];
  return typeof val === 'string' ? val : undefined;
};

export const qn = (req: Request, key: string, def?: number): number | undefined => {
  const val = req.query[key];
  if (typeof val !== 'string') return def;
  const n = Number(val);
  return isNaN(n) ? def : n;
};
