import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Follow from '@/models/Follow';
import User from '@/models/User';
import { getUserFromToken } from '@/lib/jwt';

export async function POST(request: Request) {
  try {
    const user = await getUserFromToken();
    if (!user) {
      return NextResponse.json(
        { error: 'لطفا ابتدا وارد شوید' },
        { status: 401 }
      );
    }

    await connectDB();

    const { followingId } = await request.json();

    if (!followingId) {
      return NextResponse.json(
        { error: 'اطلاعات ناقص است' },
        { status: 400 }
      );
    }

    if (user.userId === followingId) {
      return NextResponse.json(
        { error: 'شما نمی‌توانید خودتان را دنبال کنید' },
        { status: 400 }
      );
    }

    const targetUser = await User.findById(followingId);
    if (!targetUser) {
      return NextResponse.json(
        { error: 'کاربر یافت نشد' },
        { status: 404 }
      );
    }

    const existingFollow = await Follow.findOne({
      followerId: user.userId,
      followingId,
    });

    if (existingFollow) {
      await Follow.findByIdAndDelete(existingFollow._id);

      await User.findByIdAndUpdate(user.userId, {
        $pull: { following: followingId },
      });
      await User.findByIdAndUpdate(followingId, {
        $pull: { followers: user.userId },
      });

      return NextResponse.json({ following: false });
    } else {
      await Follow.create({
        followerId: user.userId,
        followingId,
      });

      await User.findByIdAndUpdate(user.userId, {
        $addToSet: { following: followingId },
      });
      await User.findByIdAndUpdate(followingId, {
        $addToSet: { followers: user.userId },
      });

      return NextResponse.json({ following: true });
    }
  } catch (error) {
    console.error('Follow error:', error);
    return NextResponse.json(
      { error: 'خطا در پردازش درخواست' },
      { status: 500 }
    );
  }
}
