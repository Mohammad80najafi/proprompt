import mongoose, { Schema, Document } from 'mongoose';
import { IPrompt } from '@/types';

export type PromptDocument = IPrompt & Document;

const PromptSchema = new Schema<PromptDocument>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    description: {
      type: String,
      required: true,
      maxlength: 500,
    },
    content: {
      type: String,
      required: true,
    },
    images: [
      {
        type: String,
      },
    ],
    category: {
      type: String,
      required: true,
      enum: ['programming', 'marketing', 'writing', 'design', 'business', 'ai_agents'],
    },
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
    creatorId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    currentVersion: {
      type: String,
      default: '0.0.0',
    },
    likes: [
      {
        type: Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    likesCount: {
      type: Number,
      default: 0,
    },
    saves: [
      {
        type: Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    forkCount: {
      type: Number,
      default: 0,
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    forkedFrom: {
      type: Schema.Types.ObjectId,
      ref: 'Prompt',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

PromptSchema.index({ title: 'text', description: 'text', tags: 'text' });
PromptSchema.index({ category: 1 });
PromptSchema.index({ creatorId: 1 });
PromptSchema.index({ createdAt: -1 });

const Prompt = mongoose.models.Prompt || mongoose.model<PromptDocument>('Prompt', PromptSchema);

export default Prompt;
