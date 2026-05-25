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

const articleSchema = z.object({
  title: z.string().min(1),
  content: z.string().min(1),
  excerpt: z.string().min(1),
  category: z.string().min(1),
  tags: z.array(z.string()).default([]),
  coverImage: z.string().optional(),
});

const slugify = (text: string): string =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') +
  '-' + Date.now().toString(36);

export const getArticles = asyncHandler(async (req: Request, res: Response) => {
  const page = Number(q(req, 'page')) || 1;
  const limit = Number(q(req, 'limit')) || 12;
  const skip = (page - 1) * limit;
  const category = q(req, 'category');

  const where: Record<string, unknown> = { isPublished: true };
  if (category) where.category = category;

  const [articles, total] = await Promise.all([
    prisma.healthArticle.findMany({
      where,
      select: {
        id: true, title: true, slug: true, excerpt: true,
        category: true, tags: true, coverImage: true,
        authorName: true, views: true, createdAt: true,
      },
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.healthArticle.count({ where }),
  ]);

  return resp.paginate(res, articles, total, page, limit);
});

export const getArticleBySlug = asyncHandler(async (req: Request, res: Response) => {
  const article = await prisma.healthArticle.findUnique({
    where: { slug: req.params.slug as string },
  });
  if (!article || !article.isPublished) return resp.error(res, 'Article not found', 404);

  await prisma.healthArticle.update({ where: { id: article.id as string }, data: { views: { increment: 1 } } });
  return resp.success(res, article);
});

export const createArticle = asyncHandler(async (req: AuthRequest, res: Response) => {
  const data = articleSchema.parse(req.body);

  let doctorId: string | undefined;
  let authorName = 'Admin';

  if (req.user!.role === 'DOCTOR') {
    const doctor = await prisma.doctor.findUnique({ where: { userId: req.user!.id } });
    if (!doctor) return resp.error(res, 'Doctor not found', 404);
    doctorId = doctor.id;
    authorName = `Dr. ${doctor.firstName} ${doctor.lastName}`;
  }

  const article = await prisma.healthArticle.create({
    data: {
      ...data,
      slug: slugify(data.title),
      doctorId,
      authorName,
      status: req.user!.role === 'ADMIN' ? 'published' : 'submitted',
      isPublished: req.user!.role === 'ADMIN',
    },
  });

  return resp.success(res, article, 'Article created', 201);
});

export const updateArticle = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = req.params.id as string;
  const data = articleSchema.partial().parse(req.body);
  const article = await prisma.healthArticle.update({ where: { id }, data });
  return resp.success(res, article, 'Article updated');
});

export const deleteArticle = asyncHandler(async (req: AuthRequest, res: Response) => {
  await prisma.healthArticle.delete({ where: { id: req.params.id as string } });
  return resp.success(res, null, 'Article deleted');
});

export const getMyArticles = asyncHandler(async (req: AuthRequest, res: Response) => {
  const doctor = await prisma.doctor.findUnique({ where: { userId: req.user!.id } });
  if (!doctor) return resp.error(res, 'Doctor not found', 404);

  const articles = await prisma.healthArticle.findMany({
    where: { doctorId: doctor.id },
    orderBy: { createdAt: 'desc' },
  });
  return resp.success(res, articles);
});
