import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Like from '@/models/Like';
import Prompt from '@/models/Prompt';
import Skill from '@/models/Skill';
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

    const { targetId, targetType } = await request.json();

    if (!targetId || !targetType) {
      return NextResponse.json(
        { error: 'اطلاعات ناقص است' },
        { status: 400 }
      );
    }

    const existingLike = await Like.findOne({
      userId: user.userId,
      targetId,
      targetType,
    });

    if (existingLike) {
      await Like.findByIdAndDelete(existingLike._id);

      if (targetType === 'prompt') {
        await Prompt.findByIdAndUpdate(targetId, {
          $pull: { likes: user.userId },
          $inc: { likesCount: -1 },
        });
      } else if (targetType === 'skill') {
        await Skill.findByIdAndUpdate(targetId, {
          $pull: { likes: user.userId },
          $inc: { likesCount: -1 },
        });
      }

      return NextResponse.json({ liked: false });
    } else {
      await Like.create({
        userId: user.userId,
        targetId,
        targetType,
      });

      if (targetType === 'prompt') {
        await Prompt.findByIdAndUpdate(targetId, {
          $addToSet: { likes: user.userId },
          $inc: { likesCount: 1 },
        });
      } else if (targetType === 'skill') {
        await Skill.findByIdAndUpdate(targetId, {
          $addToSet: { likes: user.userId },
          $inc: { likesCount: 1 },
        });
      }

      return NextResponse.json({ liked: true });
    }
  } catch (error) {
    console.error('Like error:', error);
    return NextResponse.json(
      { error: 'خطا در پردازش درخواست' },
      { status: 500 }
    );
  }
}
