export interface AuthorSummary {
  id: string;
  name: string;
  email?: string;
  role?: 'user' | 'admin';
}

export interface Post {
  _id: string;
  title: string;
  content: string;
  tags: string[];
  status: 'active' | 'hidden';
  likeCount: number;
  commentCount: number;
  author: AuthorSummary | string;
  createdAt: string;
  updatedAt: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  pages: number;
}