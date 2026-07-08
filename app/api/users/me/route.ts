import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import Prompt from '@/models/Prompt';
import Skill from '@/models/Skill';
import Like from '@/models/Like';
import { getUserFromToken } from '@/lib/jwt';
import { removeAuthCookie } from '@/lib/jwt';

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

    const { bio, username, email, avatar } = await request.json();

    const updateData: Record<string, string> = {};
    if (bio !== undefined) updateData.bio = bio;
    if (username !== undefined) updateData.username = username;
    if (email !== undefined) updateData.email = email;
    if (avatar !== undefined) updateData.avatar = avatar;

    if (username || email) {
      const existingUser = await User.findOne({
        _id: { $ne: payload.userId },
        $or: [
          ...(username ? [{ username }] : []),
          ...(email ? [{ email: email.toLowerCase() }] : []),
        ],
      });
      if (existingUser) {
        return NextResponse.json(
          { error: 'این نام کاربری یا ایمیل قبلاً استفاده شده است' },
          { status: 409 }
        );
      }
    }

    const user = await User.findByIdAndUpdate(
      payload.userId,
      updateData,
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

export async function DELETE() {
  try {
    const payload = await getUserFromToken();
    if (!payload) {
      return NextResponse.json(
        { error: 'لطفا ابتدا وارد شوید' },
        { status: 401 }
      );
    }

    await connectDB();

    // Delete user's prompts
    await Prompt.deleteMany({ creatorId: payload.userId });

    // Delete user's skills
    await Skill.deleteMany({ creatorId: payload.userId });

    // Delete user's likes
    await Like.deleteMany({ userId: payload.userId });

    // Delete user
    await User.findByIdAndDelete(payload.userId);

    // Remove auth cookie
    await removeAuthCookie();

    return NextResponse.json({ message: 'حساب کاربری با موفقیت حذف شد' });
  } catch (error) {
    console.error('Delete profile error:', error);
    return NextResponse.json(
      { error: 'خطا در حذف حساب کاربری' },
      { status: 500 }
    );
  }
}
