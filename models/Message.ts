import mongoose, { Schema, Document } from 'mongoose';
import { IMessage } from '@/types';

export type MessageDocument = IMessage & Document;

const MessageSchema = new Schema<MessageDocument>(
  {
    senderId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    receiverId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    content: {
      type: String,
      maxlength: 2000,
    },
    image: {
      type: String,
    },
    read: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

MessageSchema.index({ senderId: 1, receiverId: 1 });
MessageSchema.index({ receiverId: 1, read: 1 });

const Message = mongoose.models.Message || mongoose.model<MessageDocument>('Message', MessageSchema);

export default Message;
