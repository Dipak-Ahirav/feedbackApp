import { HttpError } from '../utils/httpError';

export type AdminStatusFilter = 'active' | 'hidden' | 'all';

export interface AdminListQuery {
  page: number;
  limit: number;
  status?: 'active' | 'hidden';
}

const MAX_LIMIT = 50;

export const adminListQueryValidator = (query: Record<string, unknown>): AdminListQuery => {
  const pageRaw = query.page;
  const limitRaw = query.limit;
  const statusRaw = query.status;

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

  let status: 'active' | 'hidden' | undefined;
  if (typeof statusRaw === 'string' && statusRaw.length > 0) {
    if (statusRaw === 'all') {
      status = undefined;
    } else if (statusRaw === 'active' || statusRaw === 'hidden') {
      status = statusRaw;
    } else {
      throw new HttpError(400, 'Invalid status');
    }
  }

  return {
    page,
    limit,
    status,
  };
};