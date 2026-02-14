import { asyncHandler } from '../utils/asyncHandler';
import { postIdParamValidator } from '../validators/post.validators';
import { likePost as likePostService, unlikePost as unlikePostService } from '../services/like.service';
import { HttpError } from '../utils/httpError';
import { sendData } from '../utils/response';

export const likePost = asyncHandler(async (req, res) => {
  const userId = req.user?.id;
  if (!userId) {
    throw new HttpError(401, 'Unauthorized');
  }

  const postId = postIdParamValidator(req.params);
  const result = await likePostService(postId, userId);

  sendData(res, result);
});

export const unlikePost = asyncHandler(async (req, res) => {
  const userId = req.user?.id;
  if (!userId) {
    throw new HttpError(401, 'Unauthorized');
  }

  const postId = postIdParamValidator(req.params);
  const result = await unlikePostService(postId, userId);

  sendData(res, result);
});