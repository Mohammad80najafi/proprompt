import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import { getUserFromToken } from '@/lib/jwt';

export async function PUT(request: Request) {
  try {
    const payload = await getUserFromToken();
    if (!payload) {
      return NextResponse.json(
        { error: 'لطفا ابتدا وارد شوید' },
        { status: 401 }
      );
    }

    await connectDB();

    const { bio } = await request.json();

    const user = await User.findByIdAndUpdate(
      payload.userId,
      { bio },
      { new: true }
    ).select('-passwordHash');

    if (!user) {
      return NextResponse.json(
        { error: 'کاربر یافت نشد' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        avatar: user.avatar,
        bio: user.bio,
        rank: user.rank,
      },
    });
  } catch (error) {
    console.error('Update profile error:', error);
    return NextResponse.json(
      { error: 'خطا در بروزرسانی پروفایل' },
      { status: 500 }
    );
  }
}
