import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Message from '@/models/Message';
import User from '@/models/User';
import { getUserFromToken } from '@/lib/jwt';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ userId: string }> }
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

    const { userId } = await params;

    const messages = await Message.find({
      $or: [
        { senderId: user.userId, receiverId: userId },
        { senderId: userId, receiverId: user.userId },
      ],
    })
      .populate('senderId', 'username avatar')
      .populate('receiverId', 'username avatar')
      .sort({ createdAt: 1 })
      .lean();

    await Message.updateMany(
      {
        senderId: userId,
        receiverId: user.userId,
        read: false,
      },
      { read: true }
    );

    return NextResponse.json({ messages });
  } catch (error) {
    console.error('Get messages error:', error);
    return NextResponse.json(
      { error: 'خطا در دریافت پیام‌ها' },
      { status: 500 }
    );
  }
}
