import Post from '../models/post.model';
import Comment from '../models/comment.model';
import { AdminListQuery } from '../validators/admin.validators';
import { HttpError } from '../utils/httpError';

export const setPostStatus = async (id: string, status: 'active' | 'hidden') => {
  const post = await Post.findByIdAndUpdate(id, { status }, { new: true }).exec();
  if (!post) {
    throw new HttpError(404, 'Post not found');
  }
  return post;
};

export const setCommentStatus = async (id: string, status: 'active' | 'hidden') => {
  const comment = await Comment.findByIdAndUpdate(id, { status }, { new: true }).exec();
  if (!comment) {
    throw new HttpError(404, 'Comment not found');
  }
  return comment;
};

export const listAdminPosts = async (query: AdminListQuery) => {
  const filter: Record<string, unknown> = {};
  if (query.status) {
    filter.status = query.status;
  }

  const skip = (query.page - 1) * query.limit;

  const [items, total] = await Promise.all([
    Post.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(query.limit)
      .populate('author', 'name email role')
      .exec(),
    Post.countDocuments(filter).exec(),
  ]);

  const pages = Math.ceil(total / query.limit) || 1;

  return {
    data: items,
    meta: {
      page: query.page,
      limit: query.limit,
      total,
      pages,
    },
  };
};

export const listAdminComments = async (query: AdminListQuery) => {
  const filter: Record<string, unknown> = {};
  if (query.status) {
    filter.status = query.status;
  }

  const skip = (query.page - 1) * query.limit;

  const [items, total] = await Promise.all([
    Comment.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(query.limit)
      .populate('author', 'name email role')
      .populate('post', 'title')
      .exec(),
    Comment.countDocuments(filter).exec(),
  ]);

  const pages = Math.ceil(total / query.limit) || 1;

  return {
    data: items,
    meta: {
      page: query.page,
      limit: query.limit,
      total,
      pages,
    },
  };
};