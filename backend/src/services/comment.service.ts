import Comment, { CommentDocument } from '../models/comment.model';
import Post from '../models/post.model';
import { CommentInput, CommentUpdateInput, ListCommentsQuery } from '../validators/comment.validators';
import { HttpError } from '../utils/httpError';
import { emitEvent } from '../config/socket';

export const createComment = async (postId: string, authorId: string, input: CommentInput) => {
  const postExists = await Post.exists({ _id: postId });
  if (!postExists) {
    throw new HttpError(404, 'Post not found');
  }

  const comment = await Comment.create({
    post: postId,
    author: authorId,
    content: input.content,
  });

  await Post.updateOne({ _id: postId }, { $inc: { commentCount: 1 } }).exec();
  await comment.populate('author', 'name email role');

  emitEvent('comment:created', { postId, comment });

  return comment;
};

export const listCommentsForPost = async (postId: string, query: ListCommentsQuery) => {
  const filter = { post: postId, status: 'active' };
  const skip = (query.page - 1) * query.limit;

  const [items, total] = await Promise.all([
    Comment.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(query.limit)
      .populate('author', 'name email role')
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

export const getCommentById = async (id: string): Promise<CommentDocument | null> => {
  return Comment.findById(id).exec();
};

export const updateComment = async (comment: CommentDocument, input: CommentUpdateInput) => {
  if (typeof input.content === 'string') {
    comment.content = input.content;
  }

  await comment.save();
  return comment;
};

export const deleteComment = async (comment: CommentDocument) => {
  const postId = comment.post.toString();
  await comment.deleteOne();
  await Post.updateOne({ _id: postId, commentCount: { $gt: 0 } }, { $inc: { commentCount: -1 } }).exec();
};