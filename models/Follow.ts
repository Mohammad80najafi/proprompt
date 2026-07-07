import mongoose, { Schema, Document } from 'mongoose';
import { IFollow } from '@/types';

export type FollowDocument = IFollow & Document;

const FollowSchema = new Schema<FollowDocument>(
  {
    followerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    followingId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

FollowSchema.index({ followerId: 1, followingId: 1 }, { unique: true });
FollowSchema.index({ followingId: 1 });

const Follow = mongoose.models.Follow || mongoose.model<FollowDocument>('Follow', FollowSchema);

export default Follow;
