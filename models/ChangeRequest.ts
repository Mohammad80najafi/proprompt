import mongoose, { Schema, Document } from 'mongoose';

export interface IChangeRequest {
  _id: mongoose.ObjectId;
  promptId: mongoose.ObjectId;
  requesterId: mongoose.ObjectId;
  originalTitle: string;
  newTitle: string;
  originalDescription: string;
  newDescription: string;
  originalContent: string;
  newContent: string;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: Date;
  updatedAt: Date;
}

export type ChangeRequestDocument = IChangeRequest & Document;

const ChangeRequestSchema = new Schema<ChangeRequestDocument>(
  {
    promptId: {
      type: Schema.Types.ObjectId,
      ref: 'Prompt',
      required: true,
    },
    requesterId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    originalTitle: {
      type: String,
      required: true,
    },
    newTitle: {
      type: String,
      required: true,
    },
    originalDescription: {
      type: String,
      required: true,
    },
    newDescription: {
      type: String,
      required: true,
    },
    originalContent: {
      type: String,
      required: true,
    },
    newContent: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected'],
      default: 'pending',
    },
  },
  {
    timestamps: true,
  }
);

ChangeRequestSchema.index({ promptId: 1, status: 1 });
ChangeRequestSchema.index({ requesterId: 1 });

const ChangeRequest = mongoose.models.ChangeRequest || mongoose.model<ChangeRequestDocument>('ChangeRequest', ChangeRequestSchema);

export default ChangeRequest;
