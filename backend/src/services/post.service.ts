import { FilterQuery, SortOrder } from 'mongoose';
import Post, { PostDocument } from '../models/post.model';
import { ListPostsQuery, PostInput, PostUpdateInput } from '../validators/post.validators';
import { HttpError } from '../utils/httpError';
import { emitEvent } from '../config/socket';

export const createPost = async (authorId: string, input: PostInput) => {
  const post = await Post.create({
    author: authorId,
    title: input.title,
    content: input.content,
    tags: input.tags ?? [],
  });

  await post.populate('author', 'name email role');
  emitEvent('post:created', { post });

  return post;
};

export const listPosts = async (query: ListPostsQuery) => {
  const filter: FilterQuery<PostDocument> = { status: 'active' };

  if (query.q) {
    const regex = new RegExp(query.q, 'i');
    filter.$or = [{ title: regex }, { content: regex }];
  }

  if (query.tag) {
    filter.tags = query.tag;
  }

  if (query.author) {
    filter.author = query.author;
  }

  const sort: Record<string, SortOrder> =
    query.sort === 'top' ? { likeCount: -1, createdAt: -1 } : { createdAt: -1 };

  const skip = (query.page - 1) * query.limit;

  const [items, total] = await Promise.all([
    Post.find(filter)
      .sort(sort)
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

export interface GetPostOptions {
  populate?: boolean;
  throwIfMissing?: boolean;
}

export const getPostById = async (id: string, options: GetPostOptions = {}) => {
  const { populate = true, throwIfMissing = true } = options;
  const query = Post.findById(id);
  if (populate) {
    query.populate('author', 'name email role');
  }

  const post = await query.exec();
  if (!post && throwIfMissing) {
    throw new HttpError(404, 'Post not found');
  }

  return post;
};

export const updatePost = async (post: PostDocument, input: PostUpdateInput) => {
  if (typeof input.title === 'string') {
    post.title = input.title;
  }
  if (typeof input.content === 'string') {
    post.content = input.content;
  }
  if (input.tags) {
    post.tags = input.tags;
  }

  await post.save();
  return post;
};

export const deletePost = async (post: PostDocument) => {
  await post.deleteOne();
};