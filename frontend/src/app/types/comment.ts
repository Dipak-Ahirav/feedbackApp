export interface AuthorSummary {
  id: string;
  name: string;
  email?: string;
  role?: 'user' | 'admin';
}

export interface CommentPostSummary {
  _id: string;
  title: string;
}

export interface Comment {
  _id: string;
  post: CommentPostSummary | string;
  author: AuthorSummary | string;
  content: string;
  status: 'active' | 'hidden';
  createdAt: string;
  updatedAt: string;
}