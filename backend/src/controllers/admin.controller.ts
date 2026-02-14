import { asyncHandler } from '../utils/asyncHandler';
import { postIdParamValidator } from '../validators/post.validators';
import { commentIdParamValidator } from '../validators/comment.validators';
import { adminListQueryValidator } from '../validators/admin.validators';
import { setPostStatus, setCommentStatus, listAdminPosts, listAdminComments } from '../services/admin.service';
import { sendData, sendMeta } from '../utils/response';

export const hidePost = asyncHandler(async (req, res) => {
  const postId = postIdParamValidator(req.params);
  const post = await setPostStatus(postId, 'hidden');
  sendData(res, post);
});

export const unhidePost = asyncHandler(async (req, res) => {
  const postId = postIdParamValidator(req.params);
  const post = await setPostStatus(postId, 'active');
  sendData(res, post);
});

export const hideComment = asyncHandler(async (req, res) => {
  const commentId = commentIdParamValidator({ commentId: req.params.id });
  const comment = await setCommentStatus(commentId, 'hidden');
  sendData(res, comment);
});

export const unhideComment = asyncHandler(async (req, res) => {
  const commentId = commentIdParamValidator({ commentId: req.params.id });
  const comment = await setCommentStatus(commentId, 'active');
  sendData(res, comment);
});

export const listPosts = asyncHandler(async (req, res) => {
  const query = adminListQueryValidator(req.query);
  const result = await listAdminPosts(query);
  sendMeta(res, result.data, result.meta);
});

export const listComments = asyncHandler(async (req, res) => {
  const query = adminListQueryValidator(req.query);
  const result = await listAdminComments(query);
  sendMeta(res, result.data, result.meta);
});