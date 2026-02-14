import { Schema, model, Document, Types } from 'mongoose';

export type PostStatus = 'active' | 'hidden';

export interface PostDocument extends Document {
  author: Types.ObjectId;
  title: string;
  content: string;
  tags: string[];
  status: PostStatus;
  likeCount: number;
  commentCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const postSchema = new Schema<PostDocument>(
  {
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    content: { type: String, required: true, trim: true, maxlength: 4000 },
    tags: {
      type: [String],
      default: [],
      validate: {
        validator: (value: string[]) => value.length <= 10,
        message: 'Tags cannot exceed 10 items',
      },
    },
    status: { type: String, enum: ['active', 'hidden'], default: 'active' },
    likeCount: { type: Number, default: 0 },
    commentCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);

const Post = model<PostDocument>('Post', postSchema);

export default Post;