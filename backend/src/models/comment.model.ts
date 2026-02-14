import { Schema, model, Document, Types } from 'mongoose';

export type CommentStatus = 'active' | 'hidden';

export interface CommentDocument extends Document {
  post: Types.ObjectId;
  author: Types.ObjectId;
  content: string;
  status: CommentStatus;
  createdAt: Date;
  updatedAt: Date;
}

const commentSchema = new Schema<CommentDocument>(
  {
    post: { type: Schema.Types.ObjectId, ref: 'Post', required: true, index: true },
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    content: { type: String, required: true, trim: true, maxlength: 1000 },
    status: { type: String, enum: ['active', 'hidden'], default: 'active' },
  },
  { timestamps: true },
);

const Comment = model<CommentDocument>('Comment', commentSchema);

export default Comment;