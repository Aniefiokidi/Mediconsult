import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth';
import * as ctrl from '../controllers/blog.controller';

const router = Router();

router.get('/articles', ctrl.getArticles);
router.get('/articles/:slug', ctrl.getArticleBySlug);

router.post('/articles', authenticate, requireRole('DOCTOR', 'ADMIN'), ctrl.createArticle);
router.put('/articles/:id', authenticate, requireRole('DOCTOR', 'ADMIN'), ctrl.updateArticle);
router.delete('/articles/:id', authenticate, requireRole('ADMIN'), ctrl.deleteArticle);
router.get('/my-articles', authenticate, requireRole('DOCTOR'), ctrl.getMyArticles);

export default router;
