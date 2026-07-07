import mongoose, { Schema, Document } from 'mongoose';
import { IUser } from '@/types';

export type UserDocument = IUser & Document;

const UserSchema = new Schema<UserDocument>(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 3,
      maxlength: 30,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    avatar: {
      type: String,
      default: '',
    },
    bio: {
      type: String,
      default: '',
      maxlength: 500,
    },
    followers: [
      {
        type: Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    following: [
      {
        type: Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    reputation: {
      type: Number,
      default: 0,
    },
    rank: {
      type: String,
      enum: ['beginner', 'explorer', 'builder', 'engineer', 'architect', 'ai_master'],
      default: 'beginner',
    },
  },
  {
    timestamps: true,
  }
);

UserSchema.index({ username: 'text', email: 'text' });

const User = mongoose.models.User || mongoose.model<UserDocument>('User', UserSchema);

export default User;
