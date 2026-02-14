import { Router } from 'express';
import { createPost, listPosts, getPostById, updatePost, deletePost } from '../controllers/post.controller';
import { createComment, listCommentsForPost } from '../controllers/comment.controller';
import { likePost, unlikePost } from '../controllers/like.controller';
import { requireAuth, optionalAuth } from '../middlewares/auth';

const router = Router();

router.post('/', requireAuth, createPost);
router.get('/', listPosts);
router.get('/:id', optionalAuth, getPostById);
router.patch('/:id', requireAuth, updatePost);
router.delete('/:id', requireAuth, deletePost);

router.post('/:id/comments', requireAuth, createComment);
router.get('/:id/comments', listCommentsForPost);

router.post('/:id/like', requireAuth, likePost);
router.delete('/:id/like', requireAuth, unlikePost);

export default router;