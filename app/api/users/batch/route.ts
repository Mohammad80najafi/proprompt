import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const ids = searchParams.get('ids');

    if (!ids) {
      return NextResponse.json(
        { error: 'ids parameter is required' },
        { status: 400 }
      );
    }

    await connectDB();

    const idArray = ids.split(',').filter(Boolean);

    const users = await User.find({ _id: { $in: idArray } })
      .select('username avatar rank')
      .lean();

    return NextResponse.json({ users });
  } catch (error) {
    console.error('Batch users error:', error);
    return NextResponse.json(
      { error: 'خطا در دریافت اطلاعات کاربران' },
      { status: 500 }
    );
  }
}
