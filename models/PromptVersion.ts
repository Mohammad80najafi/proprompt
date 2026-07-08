import mongoose, { Schema, Document } from 'mongoose';
import { IPromptVersion } from '@/types';

export type PromptVersionDocument = IPromptVersion & Document;

const PromptVersionSchema = new Schema<PromptVersionDocument>(
  {
    promptId: {
      type: Schema.Types.ObjectId,
      ref: 'Prompt',
      required: true,
    },
    versionNumber: {
      type: String,
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    changes: {
      type: String,
      default: '',
    },
    authorId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

PromptVersionSchema.index({ promptId: 1, versionNumber: 1 });

const PromptVersion =
  mongoose.models.PromptVersion ||
  mongoose.model<PromptVersionDocument>('PromptVersion', PromptVersionSchema);

export default PromptVersion;
