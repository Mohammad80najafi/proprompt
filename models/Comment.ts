import mongoose, { Schema, Document } from 'mongoose';
import { IComment } from '@/types';

export type CommentDocument = IComment & Document;

const CommentSchema = new Schema<CommentDocument>(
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
    content: {
      type: String,
      required: true,
      maxlength: 1000,
    },
  },
  {
    timestamps: true,
  }
);

CommentSchema.index({ targetId: 1, targetType: 1 });
CommentSchema.index({ userId: 1 });

const Comment = mongoose.models.Comment || mongoose.model<CommentDocument>('Comment', CommentSchema);

export default Comment;
