import mongoose, { Schema, Document } from 'mongoose';
import { ISave } from '@/types';

export type SaveDocument = ISave & Document;

const SaveSchema = new Schema<SaveDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    promptId: {
      type: Schema.Types.ObjectId,
      ref: 'Prompt',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

SaveSchema.index({ userId: 1, promptId: 1 }, { unique: true });

const Save = mongoose.models.Save || mongoose.model<SaveDocument>('Save', SaveSchema);

export default Save;
