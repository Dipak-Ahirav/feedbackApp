import { Router } from 'express';
import { updateComment, deleteComment } from '../controllers/comment.controller';
import { requireAuth } from '../middlewares/auth';

const router = Router();

router.patch('/:commentId', requireAuth, updateComment);
router.delete('/:commentId', requireAuth, deleteComment);

export default router;