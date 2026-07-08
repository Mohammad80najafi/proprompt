import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import { signToken, setAuthCookie } from '@/lib/jwt';

export async function POST(request: Request) {
  try {
    await connectDB();

    const { username, email, password, avatar } = await request.json();

    if (!username || !email || !password) {
      return NextResponse.json(
        { error: 'لطفا تمام فیلدها را پر کنید' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: 'رمز عبور باید حداقل 6 کاراکتر باشد' },
        { status: 400 }
      );
    }

    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return NextResponse.json(
        { error: 'این ایمیل یا نام کاربری قبلاً استفاده شده است' },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await User.create({
      username,
      email,
      passwordHash,
      avatar: avatar || '',
    });

    const token = signToken({
      userId: user._id.toString(),
      email: user.email,
      username: user.username,
    });

    await setAuthCookie(token);

    return NextResponse.json(
      {
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          avatar: user.avatar,
          rank: user.rank,
        },
        token,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: 'خطا در ثبت نام' },
      { status: 500 }
    );
  }
}
