import { HttpError } from '../utils/httpError';

export interface CommentInput {
  content: string;
}

export interface CommentUpdateInput {
  content?: string;
}

export interface ListCommentsQuery {
  page: number;
  limit: number;
}

const MAX_LIMIT = 50;

export const createCommentValidator = (body: unknown): CommentInput => {
  if (!body || typeof body !== 'object') {
    throw new HttpError(400, 'Invalid request body');
  }

  const { content } = body as Record<string, unknown>;

  if (typeof content !== 'string' || content.trim().length < 1 || content.length > 1000) {
    throw new HttpError(400, 'Content is required and must be <= 1000 characters');
  }

  return { content: content.trim() };
};

export const updateCommentValidator = (body: unknown): CommentUpdateInput => {
  if (!body || typeof body !== 'object') {
    throw new HttpError(400, 'Invalid request body');
  }

  const { content } = body as Record<string, unknown>;

  if (content === undefined) {
    throw new HttpError(400, 'No fields to update');
  }

  if (typeof content !== 'string' || content.trim().length < 1 || content.length > 1000) {
    throw new HttpError(400, 'Content must be <= 1000 characters');
  }

  return { content: content.trim() };
};

export const listCommentsQueryValidator = (query: Record<string, unknown>): ListCommentsQuery => {
  const pageRaw = query.page;
  const limitRaw = query.limit;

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

  return { page, limit };
};

export const postIdParamValidator = (params: Record<string, unknown>): string => {
  const id = params.id;
  if (typeof id !== 'string' || id.trim().length === 0) {
    throw new HttpError(400, 'Invalid post id');
  }
  return id;
};

export const commentIdParamValidator = (params: Record<string, unknown>): string => {
  const id = params.commentId;
  if (typeof id !== 'string' || id.trim().length === 0) {
    throw new HttpError(400, 'Invalid comment id');
  }
  return id;
};