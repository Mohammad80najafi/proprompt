import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Comment from '@/models/Comment';
import User from '@/models/User';
import { getUserFromToken } from '@/lib/jwt';

export async function GET(request: Request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const targetId = searchParams.get('targetId');
    const targetType = searchParams.get('targetType');

    if (!targetId || !targetType) {
      return NextResponse.json(
        { error: 'اطلاعات ناقص است' },
        { status: 400 }
      );
    }

    const comments = await Comment.find({ targetId, targetType })
      .populate('userId', 'username avatar')
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ comments });
  } catch (error) {
    console.error('Get comments error:', error);
    return NextResponse.json(
      { error: 'خطا در دریافت نظرات' },
      { status: 500 }
    );
  }
}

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

    const { targetId, targetType, content } = await request.json();

    if (!targetId || !targetType || !content) {
      return NextResponse.json(
        { error: 'اطلاعات ناقص است' },
        { status: 400 }
      );
    }

    const comment = await Comment.create({
      userId: user.userId,
      targetId,
      targetType,
      content,
    });

    const populatedComment = await Comment.findById(comment._id)
      .populate('userId', 'username avatar')
      .lean();

    return NextResponse.json(
      { comment: populatedComment },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create comment error:', error);
    return NextResponse.json(
      { error: 'خطا در ایجاد نظر' },
      { status: 500 }
    );
  }
}
