import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import { getUserFromToken, getTokenFromCookie } from '@/lib/jwt';

export async function GET() {
  try {
    const payload = await getUserFromToken();
    if (!payload) {
      return NextResponse.json(
        { error: 'لطفا ابتدا وارد شوید' },
        { status: 401 }
      );
    }

    await connectDB();

    const user = await User.findById(payload.userId).select('-passwordHash');
    if (!user) {
      return NextResponse.json(
        { error: 'کاربر یافت نشد' },
        { status: 404 }
      );
    }

    const token = await getTokenFromCookie();

    return NextResponse.json({
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        avatar: user.avatar,
        bio: user.bio,
        rank: user.rank,
        reputation: user.reputation,
        followersCount: user.followers.length,
        followingCount: user.following.length,
      },
      token,
    });
  } catch (error) {
    console.error('Get user error:', error);
    return NextResponse.json(
      { error: 'خطا در دریافت اطلاعات کاربر' },
      { status: 500 }
    );
  }
}
