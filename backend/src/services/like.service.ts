import Like from '../models/like.model';
import Post from '../models/post.model';
import { HttpError } from '../utils/httpError';
import { emitEvent } from '../config/socket';

const ensurePostExists = async (postId: string) => {
  const exists = await Post.exists({ _id: postId });
  if (!exists) {
    throw new HttpError(404, 'Post not found');
  }
};

export const likePost = async (postId: string, userId: string) => {
  await ensurePostExists(postId);

  try {
    await Like.create({ post: postId, user: userId });
    await Post.updateOne({ _id: postId }, { $inc: { likeCount: 1 } }).exec();
    const post = await Post.findById(postId).select('likeCount').exec();
    emitEvent('post:liked', { postId, likeCount: post?.likeCount ?? undefined });
    return { liked: true };
  } catch (err) {
    const code = (err as { code?: number } | undefined)?.code;
    if (code === 11000) {
      return { liked: true, alreadyLiked: true };
    }
    throw err;
  }
};

export const unlikePost = async (postId: string, userId: string) => {
  await ensurePostExists(postId);

  const removed = await Like.findOneAndDelete({ post: postId, user: userId }).exec();
  if (removed) {
    await Post.updateOne({ _id: postId, likeCount: { $gt: 0 } }, { $inc: { likeCount: -1 } }).exec();
  }

  return { liked: false };
};