import { Router } from 'express';
import {
  hidePost,
  unhidePost,
  hideComment,
  unhideComment,
  listPosts,
  listComments,
} from '../controllers/admin.controller';
import { requireAuth, requireRole } from '../middlewares/auth';

const router = Router();

router.use(requireAuth, requireRole('admin'));

router.get('/posts', listPosts);
router.get('/comments', listComments);

router.patch('/posts/:id/hide', hidePost);
router.patch('/posts/:id/unhide', unhidePost);
router.patch('/comments/:id/hide', hideComment);
router.patch('/comments/:id/unhide', unhideComment);

export default router;