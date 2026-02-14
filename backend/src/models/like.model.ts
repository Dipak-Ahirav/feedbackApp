import { Schema, model, Document, Types } from 'mongoose';

export interface LikeDocument extends Document {
  post: Types.ObjectId;
  user: Types.ObjectId;
  createdAt: Date;
}

const likeSchema = new Schema<LikeDocument>(
  {
    post: { type: Schema.Types.ObjectId, ref: 'Post', required: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

likeSchema.index({ post: 1, user: 1 }, { unique: true });

const Like = model<LikeDocument>('Like', likeSchema);

export default Like;