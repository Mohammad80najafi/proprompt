import mongoose, { Schema, Document } from 'mongoose';
import { ISkill } from '@/types';

export type SkillDocument = ISkill & Document;

const SkillSchema = new Schema<SkillDocument>(
  {
    name: {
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
    instructions: {
      type: String,
      required: true,
    },
    workflow: {
      type: String,
      default: '',
    },
    dependencies: [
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
    version: {
      type: Number,
      default: 1,
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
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
  },
  {
    timestamps: true,
  }
);

SkillSchema.index({ name: 'text', description: 'text' });
SkillSchema.index({ creatorId: 1 });
SkillSchema.index({ createdAt: -1 });

const Skill = mongoose.models.Skill || mongoose.model<SkillDocument>('Skill', SkillSchema);

export default Skill;
