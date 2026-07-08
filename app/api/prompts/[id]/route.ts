import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Prompt from '@/models/Prompt';
import PromptVersion from '@/models/PromptVersion';
import User from '@/models/User';
import { getUserFromToken } from '@/lib/jwt';

function incrementVersion(version: string | number, type: 'major' | 'minor' | 'patch'): string {
  const versionStr = String(version);
  const parts = versionStr.split('.').map(Number);
  let [major, minor, patch] = parts.length === 3 ? parts : [0, 0, 0];

  switch (type) {
    case 'major':
      major += 1;
      minor = 0;
      patch = 0;
      break;
    case 'minor':
      minor += 1;
      patch = 0;
      break;
    case 'patch':
      patch += 1;
      break;
  }

  return `${major}.${minor}.${patch}`;
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const { id } = await params;

    const prompt = await Prompt.findById(id)
      .populate('creatorId', 'username avatar rank reputation')
      .populate('forkedFrom', 'title creatorId')
      .lean();

    if (!prompt) {
      return NextResponse.json(
        { error: 'پرامپت یافت نشد' },
        { status: 404 }
      );
    }

    const versions = await PromptVersion.find({ promptId: id })
      .populate('authorId', 'username avatar')
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ prompt, versions });
  } catch (error) {
    console.error('Get prompt error:', error);
    return NextResponse.json(
      { error: 'خطا در دریافت پرامپت' },
      { status: 500 }
    );
  }
}

export async function PUT(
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
    const { content, changes, title, description, images, versionType } = await request.json();

    const prompt = await Prompt.findById(id);
    if (!prompt) {
      return NextResponse.json(
        { error: 'پرامپت یافت نشد' },
        { status: 404 }
      );
    }

    if (prompt.creatorId.toString() !== user.userId) {
      return NextResponse.json(
        { error: 'شما اجازه ویرایش این پرامپت را ندارید' },
        { status: 403 }
      );
    }

    const newVersion = incrementVersion(prompt.currentVersion, versionType || 'patch');

    if (content) {
      prompt.content = content;
      prompt.currentVersion = newVersion;

      await PromptVersion.create({
        promptId: id,
        versionNumber: newVersion,
        content,
        changes: changes || `آپدیت به نسخه ${newVersion}`,
        authorId: user.userId,
      });
    }

    if (title) prompt.title = title;
    if (description) prompt.description = description;
    if (images !== undefined) prompt.images = images;

    await prompt.save();

    const updatedPrompt = await Prompt.findById(id)
      .populate('creatorId', 'username avatar rank reputation')
      .lean();

    return NextResponse.json({ prompt: updatedPrompt });
  } catch (error) {
    console.error('Update prompt error:', error);
    return NextResponse.json(
      { error: 'خطا در بروزرسانی پرامپت' },
      { status: 500 }
    );
  }
}

export async function DELETE(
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

    const prompt = await Prompt.findById(id);
    if (!prompt) {
      return NextResponse.json(
        { error: 'پرامپت یافت نشد' },
        { status: 404 }
      );
    }

    if (prompt.creatorId.toString() !== user.userId) {
      return NextResponse.json(
        { error: 'شما اجازه حذف این پرامپت را ندارید' },
        { status: 403 }
      );
    }

    await PromptVersion.deleteMany({ promptId: id });
    await Prompt.findByIdAndDelete(id);

    return NextResponse.json({ message: 'پرامپت با موفقیت حذف شد' });
  } catch (error) {
    console.error('Delete prompt error:', error);
    return NextResponse.json(
      { error: 'خطا در حذف پرامپت' },
      { status: 500 }
    );
  }
}
