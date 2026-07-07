import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import Prompt from '@/models/Prompt';
import { getUserFromToken } from '@/lib/jwt';

export async function GET() {
  try {
    const user = await getUserFromToken();
    if (!user) {
      return NextResponse.json(
        { error: 'لطفا ابتدا وارد شوید' },
        { status: 401 }
      );
    }

    await connectDB();

    const currentUser = await User.findById(user.userId);
    if (!currentUser) {
      return NextResponse.json(
        { error: 'کاربر یافت نشد' },
        { status: 404 }
      );
    }

    const prompts = await Prompt.find({
      creatorId: { $in: currentUser.following },
    })
      .populate('creatorId', 'username avatar')
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    return NextResponse.json({ prompts });
  } catch (error) {
    console.error('Get following feed error:', error);
    return NextResponse.json(
      { error: 'خطا در دریافت فید' },
      { status: 500 }
    );
  }
}
