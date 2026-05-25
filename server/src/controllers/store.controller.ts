import { Request, Response } from 'express';
import { z } from 'zod';
import prisma from '../prisma/client';
import { AuthRequest } from '../types';
import { asyncHandler } from '../utils/asyncHandler';
import * as resp from '../utils/response';

const q = (req: Request, key: string): string | undefined => {
  const v = req.query[key];
  return typeof v === 'string' ? v : undefined;
};

export const getProducts = asyncHandler(async (req: Request, res: Response) => {
  const category = q(req, 'category');
  const search = q(req, 'search');
  const where: Record<string, unknown> = { isActive: true };
  if (category) where.category = category;
  if (search) where.name = { contains: search, mode: 'insensitive' };

  const products = await prisma.product.findMany({ where, orderBy: { name: 'asc' } });
  return resp.success(res, products);
});

export const getProductById = asyncHandler(async (req: Request, res: Response) => {
  const product = await prisma.product.findUnique({ where: { id: req.params.id as string } });
  if (!product || !product.isActive) return resp.error(res, 'Product not found', 404);
  return resp.success(res, product);
});

export const getMyOrders = asyncHandler(async (req: AuthRequest, res: Response) => {
  const patient = await prisma.patient.findUnique({ where: { userId: req.user!.id } });
  if (!patient) return resp.error(res, 'Patient not found', 404);

  const orders = await prisma.order.findMany({
    where: { patientId: patient.id },
    include: { items: { include: { product: true } } },
    orderBy: { createdAt: 'desc' },
  });
  return resp.success(res, orders);
});

export const createOrder = asyncHandler(async (req: AuthRequest, res: Response) => {
  const data = z.object({
    items: z.array(z.object({ productId: z.string(), quantity: z.number().int().positive() })),
    shippingAddress: z.string(),
  }).parse(req.body);

  const patient = await prisma.patient.findUnique({ where: { userId: req.user!.id } });
  if (!patient) return resp.error(res, 'Patient not found', 404);

  const products = await prisma.product.findMany({
    where: { id: { in: data.items.map((i) => i.productId) } },
  });

  const productMap = Object.fromEntries(products.map((p) => [p.id, p]));
  const total = data.items.reduce((sum, item) => {
    const p = productMap[item.productId];
    return sum + (p ? p.price * item.quantity : 0);
  }, 0);

  const order = await prisma.order.create({
    data: {
      patientId: patient.id,
      total,
      shippingAddress: data.shippingAddress,
      items: {
        create: data.items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          price: productMap[item.productId]?.price || 0,
        })),
      },
    },
    include: { items: { include: { product: true } } },
  });

  return resp.success(res, order, 'Order created', 201);
});
