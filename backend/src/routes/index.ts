import { Router } from 'express';
import healthRouter from './health.routes';
import authRouter from './auth.routes';
import postRouter from './post.routes';
import commentRouter from './comment.routes';
import adminRouter from './admin.routes';

const router = Router();

router.use('/health', healthRouter);
router.use('/auth', authRouter);
router.use('/posts', postRouter);
router.use('/comments', commentRouter);
router.use('/admin', adminRouter);

export default router;