import { HttpError } from '../utils/httpError';

export type SortMode = 'latest' | 'top';

export interface PostInput {
  title: string;
  content: string;
  tags?: string[];
}

export interface PostUpdateInput {
  title?: string;
  content?: string;
  tags?: string[];
}

export interface ListPostsQuery {
  page: number;
  limit: number;
  q?: string;
  tag?: string;
  sort: SortMode;
  author?: string;
}

const MAX_LIMIT = 50;

const isStringArray = (value: unknown): value is string[] => {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
};

const normalizeTags = (tags?: string[]) => {
  if (!tags) return undefined;
  const normalized = tags
    .map((tag) => tag.trim())
    .filter((tag) => tag.length > 0);

  if (normalized.length > 10) {
    throw new HttpError(400, 'Tags cannot exceed 10 items');
  }

  return normalized;
};

export const createPostValidator = (body: unknown): PostInput => {
  if (!body || typeof body !== 'object') {
    throw new HttpError(400, 'Invalid request body');
  }

  const { title, content, tags } = body as Record<string, unknown>;

  if (typeof title !== 'string' || title.trim().length < 1 || title.length > 120) {
    throw new HttpError(400, 'Title is required and must be <= 120 characters');
  }

  if (typeof content !== 'string' || content.trim().length < 1 || content.length > 4000) {
    throw new HttpError(400, 'Content is required and must be <= 4000 characters');
  }

  if (tags !== undefined && !isStringArray(tags)) {
    throw new HttpError(400, 'Tags must be an array of strings');
  }

  const normalizedTags = normalizeTags(tags as string[] | undefined);

  return {
    title: title.trim(),
    content: content.trim(),
    tags: normalizedTags,
  };
};

export const updatePostValidator = (body: unknown): PostUpdateInput => {
  if (!body || typeof body !== 'object') {
    throw new HttpError(400, 'Invalid request body');
  }

  const { title, content, tags } = body as Record<string, unknown>;
  if (title === undefined && content === undefined && tags === undefined) {
    throw new HttpError(400, 'No fields to update');
  }

  const update: PostUpdateInput = {};

  if (title !== undefined) {
    if (typeof title !== 'string' || title.trim().length < 1 || title.length > 120) {
      throw new HttpError(400, 'Title must be <= 120 characters');
    }
    update.title = title.trim();
  }

  if (content !== undefined) {
    if (typeof content !== 'string' || content.trim().length < 1 || content.length > 4000) {
      throw new HttpError(400, 'Content must be <= 4000 characters');
    }
    update.content = content.trim();
  }

  if (tags !== undefined) {
    if (!isStringArray(tags)) {
      throw new HttpError(400, 'Tags must be an array of strings');
    }
    update.tags = normalizeTags(tags);
  }

  return update;
};

export const listPostsQueryValidator = (query: Record<string, unknown>): ListPostsQuery => {
  const pageRaw = query.page;
  const limitRaw = query.limit;
  const qRaw = query.q;
  const tagRaw = query.tag;
  const sortRaw = query.sort;
  const authorRaw = query.author;

  let page = 1;
  if (pageRaw !== undefined) {
    const parsed = Number(pageRaw);
    if (!Number.isFinite(parsed) || parsed < 1) {
      throw new HttpError(400, 'Invalid page');
    }
    page = Math.floor(parsed);
  }

  let limit = 10;
  if (limitRaw !== undefined) {
    const parsed = Number(limitRaw);
    if (!Number.isFinite(parsed) || parsed < 1) {
      throw new HttpError(400, 'Invalid limit');
    }
    limit = Math.min(Math.floor(parsed), MAX_LIMIT);
  }

  const q = typeof qRaw === 'string' && qRaw.trim().length > 0 ? qRaw.trim() : undefined;
  const tag = typeof tagRaw === 'string' && tagRaw.trim().length > 0 ? tagRaw.trim() : undefined;
  const author =
    typeof authorRaw === 'string' && authorRaw.trim().length > 0 ? authorRaw.trim() : undefined;

  let sort: SortMode = 'latest';
  if (typeof sortRaw === 'string') {
    if (sortRaw !== 'latest' && sortRaw !== 'top') {
      throw new HttpError(400, 'Invalid sort');
    }
    sort = sortRaw;
  }

  return {
    page,
    limit,
    q,
    tag,
    sort,
    author,
  };
};

export const postIdParamValidator = (params: Record<string, unknown>): string => {
  const id = params.id;
  if (typeof id !== 'string' || id.trim().length === 0) {
    throw new HttpError(400, 'Invalid post id');
  }
  return id;
};