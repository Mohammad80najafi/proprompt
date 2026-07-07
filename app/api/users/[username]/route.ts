import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import Prompt from '@/models/Prompt';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ username: string }> }
) {
  try {
    await connectDB();

    const { username } = await params;

    const user = await User.findOne({ username })
      .select('-passwordHash')
      .lean();

    if (!user) {
      return NextResponse.json(
        { error: 'کاربر یافت نشد' },
        { status: 404 }
      );
    }

    const prompts = await Prompt.find({ creatorId: user._id })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    return NextResponse.json({ user, prompts });
  } catch (error) {
    console.error('Get user error:', error);
    return NextResponse.json(
      { error: 'خطا در دریافت اطلاعات کاربر' },
      { status: 500 }
    );
  }
}
