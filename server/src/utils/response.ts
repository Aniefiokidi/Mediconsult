import { Response } from 'express';

export const success = <T>(res: Response, data: T, message = 'Success', statusCode = 200) => {
  return res.status(statusCode).json({ success: true, data, message });
};

export const error = (res: Response, message: string, statusCode = 400, details?: unknown[]) => {
  return res.status(statusCode).json({ success: false, error: message, details });
};

export const paginate = <T>(
  res: Response,
  data: T[],
  total: number,
  page: number,
  limit: number,
  message = 'Success'
) => {
  return res.status(200).json({
    success: true,
    data,
    message,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  });
};
