import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Prompt from '@/models/Prompt';
import PromptVersion from '@/models/PromptVersion';
import User from '@/models/User';
import { getUserFromToken } from '@/lib/jwt';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getUserFromToken();
    if (!user) {
      return NextResponse.json(
        { error: 'لطفا ابتدا وارد شوید' },
        { status: 401 }
      );
    }

    await connectDB();

    const { id } = await params;

    const originalPrompt = await Prompt.findById(id);
    if (!originalPrompt) {
      return NextResponse.json(
        { error: 'پرامپت یافت نشد' },
        { status: 404 }
      );
    }

    // Check if user already forked this prompt
    const existingFork = await Prompt.findOne({
      forkedFrom: id,
      creatorId: user.userId,
    });
    if (existingFork) {
      return NextResponse.json(
        { forkedPromptId: existingFork._id, message: 'شما قبلاً این پرامپت را فورک کرده‌اید' },
        { status: 200 }
      );
    }

    // Get the latest version content
    const latestVersion = await PromptVersion.findOne({ promptId: id })
      .sort({ versionNumber: -1 })
      .lean();

    const content = latestVersion ? latestVersion.content : originalPrompt.content;

    // Create forked prompt
    const forkedPrompt = await Prompt.create({
      title: originalPrompt.title,
      description: originalPrompt.description,
      content,
      category: originalPrompt.category,
      tags: originalPrompt.tags,
      creatorId: user.userId,
      currentVersion: 1,
      forkedFrom: id,
      forkCount: 0,
      rating: 0,
    });

    // Create initial version for forked prompt
    await PromptVersion.create({
      promptId: forkedPrompt._id,
      versionNumber: 1,
      content,
      changes: `فورک از پرامپت "${originalPrompt.title}"`,
      authorId: user.userId,
    });

    // Increment fork count on original
    await Prompt.findByIdAndUpdate(id, {
      $inc: { forkCount: 1 },
    });

    return NextResponse.json(
      { forkedPromptId: forkedPrompt._id },
      { status: 201 }
    );
  } catch (error) {
    console.error('Fork error:', error);
    return NextResponse.json(
      { error: 'خطا در فورک پرامپت' },
      { status: 500 }
    );
  }
}
