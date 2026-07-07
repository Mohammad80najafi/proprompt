import mongoose, { Schema, Document } from 'mongoose';
import { ILike } from '@/types';

export type LikeDocument = ILike & Document;

const LikeSchema = new Schema<LikeDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    targetId: {
      type: Schema.Types.ObjectId,
      required: true,
    },
    targetType: {
      type: String,
      enum: ['prompt', 'skill'],
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

LikeSchema.index({ targetId: 1, targetType: 1 });
LikeSchema.index({ userId: 1, targetId: 1, targetType: 1 }, { unique: true });

const Like = mongoose.models.Like || mongoose.model<LikeDocument>('Like', LikeSchema);

export default Like;
