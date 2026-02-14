import { asyncHandler } from '../utils/asyncHandler';
import {
  createPostValidator,
  updatePostValidator,
  listPostsQueryValidator,
  postIdParamValidator,
} from '../validators/post.validators';
import {
  createPost as createPostService,
  listPosts as listPostsService,
  getPostById as getPostByIdService,
  updatePost as updatePostService,
  deletePost as deletePostService,
} from '../services/post.service';
import { HttpError } from '../utils/httpError';
import { sendData, sendMeta } from '../utils/response';

const getAuthorId = (postAuthor: unknown): string => {
  if (postAuthor && typeof postAuthor === 'object' && 'id' in postAuthor) {
    return String((postAuthor as { id: string }).id);
  }
  if (postAuthor && typeof postAuthor === 'object' && '_id' in postAuthor) {
    return String((postAuthor as { _id: string })._id);
  }
  return String(postAuthor);
};

export const createPost = asyncHandler(async (req, res) => {
  const userId = req.user?.id;
  if (!userId) {
    throw new HttpError(401, 'Unauthorized');
  }

  const input = createPostValidator(req.body);
  const post = await createPostService(userId, input);

  sendData(res, post, 201);
});

export const listPosts = asyncHandler(async (req, res) => {
  const query = listPostsQueryValidator(req.query);
  const result = await listPostsService(query);

  sendMeta(res, result.data, result.meta);
});

export const getPostById = asyncHandler(async (req, res) => {
  const postId = postIdParamValidator(req.params);
  const post = await getPostByIdService(postId, { populate: true, throwIfMissing: true });

  if (post.status === 'hidden') {
    const userId = req.user?.id;
    const role = req.user?.role;
    const authorId = getAuthorId(post.author);
    const isOwner = userId && authorId === userId;
    const isAdmin = role === 'admin';

    if (!isOwner && !isAdmin) {
      throw new HttpError(404, 'Post not found');
    }
  }

  sendData(res, post);
});

export const updatePost = asyncHandler(async (req, res) => {
  const userId = req.user?.id;
  const role = req.user?.role;
  if (!userId || !role) {
    throw new HttpError(401, 'Unauthorized');
  }

  const postId = postIdParamValidator(req.params);
  const input = updatePostValidator(req.body);

  const post = await getPostByIdService(postId, { populate: false, throwIfMissing: false });
  if (!post) {
    throw new HttpError(404, 'Post not found');
  }

  const isOwner = post.author.toString() === userId;
  if (!isOwner && role !== 'admin') {
    throw new HttpError(403, 'Forbidden');
  }

  const updated = await updatePostService(post, input);
  sendData(res, updated);
});

export const deletePost = asyncHandler(async (req, res) => {
  const userId = req.user?.id;
  const role = req.user?.role;
  if (!userId || !role) {
    throw new HttpError(401, 'Unauthorized');
  }

  const postId = postIdParamValidator(req.params);
  const post = await getPostByIdService(postId, { populate: false, throwIfMissing: false });
  if (!post) {
    throw new HttpError(404, 'Post not found');
  }

  const isOwner = post.author.toString() === userId;
  if (!isOwner && role !== 'admin') {
    throw new HttpError(403, 'Forbidden');
  }

  await deletePostService(post);
  sendData(res, { id: postId });
});