import { ObjectId } from 'mongoose';

export interface IUser {
  _id: ObjectId;
  username: string;
  email: string;
  passwordHash: string;
  avatar?: string;
  bio?: string;
  followers: ObjectId[];
  following: ObjectId[];
  reputation: number;
  rank: 'beginner' | 'explorer' | 'builder' | 'engineer' | 'architect' | 'ai_master';
  createdAt: Date;
  updatedAt: Date;
}

export interface IPrompt {
  _id: ObjectId;
  title: string;
  description: string;
  content: string;
  images: string[];
  category: string;
  tags: string[];
  creatorId: ObjectId;
  currentVersion: string;
  likes: ObjectId[];
  saves: ObjectId[];
  forkCount: number;
  rating: number;
  forkedFrom?: ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export interface IPromptVersion {
  _id: ObjectId;
  promptId: ObjectId;
  versionNumber: string;
  content: string;
  changes: string;
  authorId: ObjectId;
  createdAt: Date;
}

export interface ISkill {
  _id: ObjectId;
  name: string;
  description: string;
  instructions: string;
  workflow: string;
  dependencies: string[];
  creatorId: ObjectId;
  version: number;
  rating: number;
  likes: ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

export interface IComment {
  _id: ObjectId;
  userId: ObjectId;
  targetId: ObjectId;
  targetType: 'prompt' | 'skill';
  content: string;
  createdAt: Date;
}

export interface ILike {
  _id: ObjectId;
  userId: ObjectId;
  targetId: ObjectId;
  targetType: 'prompt' | 'skill';
}

export interface ISave {
  _id: ObjectId;
  userId: ObjectId;
  promptId: ObjectId;
}

export interface IFollow {
  _id: ObjectId;
  followerId: ObjectId;
  followingId: ObjectId;
}

export interface IMessage {
  _id: ObjectId;
  senderId: ObjectId;
  receiverId: ObjectId;
  content?: string;
  image?: string;
  read: boolean;
  createdAt: Date;
}

export type Category = 'programming' | 'marketing' | 'writing' | 'design' | 'business' | 'ai_agents';

export type SortOption = 'trending' | 'newest' | 'most_forked' | 'highest_rated';
