import { asyncHandler } from '../utils/asyncHandler';
import {
  createCommentValidator,
  updateCommentValidator,
  listCommentsQueryValidator,
  postIdParamValidator,
  commentIdParamValidator,
} from '../validators/comment.validators';
import {
  createComment as createCommentService,
  listCommentsForPost as listCommentsForPostService,
  updateComment as updateCommentService,
  deleteComment as deleteCommentService,
  getCommentById,
} from '../services/comment.service';
import { HttpError } from '../utils/httpError';
import { sendData, sendMeta } from '../utils/response';

export const createComment = asyncHandler(async (req, res) => {
  const userId = req.user?.id;
  if (!userId) {
    throw new HttpError(401, 'Unauthorized');
  }

  const postId = postIdParamValidator(req.params);
  const input = createCommentValidator(req.body);
  const comment = await createCommentService(postId, userId, input);

  sendData(res, comment, 201);
});

export const listCommentsForPost = asyncHandler(async (req, res) => {
  const postId = postIdParamValidator(req.params);
  const query = listCommentsQueryValidator(req.query);
  const result = await listCommentsForPostService(postId, query);

  sendMeta(res, result.data, result.meta);
});

export const updateComment = asyncHandler(async (req, res) => {
  const userId = req.user?.id;
  const role = req.user?.role;
  if (!userId || !role) {
    throw new HttpError(401, 'Unauthorized');
  }

  const commentId = commentIdParamValidator(req.params);
  const input = updateCommentValidator(req.body);

  const comment = await getCommentById(commentId);
  if (!comment) {
    throw new HttpError(404, 'Comment not found');
  }

  const isOwner = comment.author.toString() === userId;
  if (!isOwner && role !== 'admin') {
    throw new HttpError(403, 'Forbidden');
  }

  const updated = await updateCommentService(comment, input);
  sendData(res, updated);
});

export const deleteComment = asyncHandler(async (req, res) => {
  const userId = req.user?.id;
  const role = req.user?.role;
  if (!userId || !role) {
    throw new HttpError(401, 'Unauthorized');
  }

  const commentId = commentIdParamValidator(req.params);
  const comment = await getCommentById(commentId);
  if (!comment) {
    throw new HttpError(404, 'Comment not found');
  }

  const isOwner = comment.author.toString() === userId;
  if (!isOwner && role !== 'admin') {
    throw new HttpError(403, 'Forbidden');
  }

  await deleteCommentService(comment);
  sendData(res, { id: commentId });
});