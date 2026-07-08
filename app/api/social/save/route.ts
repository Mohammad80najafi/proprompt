import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Save from '@/models/Save';
import Prompt from '@/models/Prompt';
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

    const { promptId } = await request.json();

    if (!promptId) {
      return NextResponse.json(
        { error: 'اطلاعات ناقص است' },
        { status: 400 }
      );
    }

    const existingSave = await Save.findOne({
      userId: user.userId,
      promptId,
    });

    if (existingSave) {
      await Save.findByIdAndDelete(existingSave._id);

      await Prompt.findByIdAndUpdate(promptId, {
        $pull: { saves: user.userId },
      });

      return NextResponse.json({ saved: false });
    } else {
      await Save.create({
        userId: user.userId,
        promptId,
      });

      await Prompt.findByIdAndUpdate(promptId, {
        $addToSet: { saves: user.userId },
      });

      return NextResponse.json({ saved: true });
    }
  } catch (error) {
    console.error('Save error:', error);
    return NextResponse.json(
      { error: 'خطا در پردازش درخواست' },
      { status: 500 }
    );
  }
}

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

    const saves = await Save.find({ userId: user.userId })
      .populate({
        path: 'promptId',
        populate: { path: 'creatorId', select: 'username avatar' },
      })
      .sort({ createdAt: -1 })
      .lean();

    const prompts = saves.map((save) => save.promptId);

    return NextResponse.json({ prompts });
  } catch (error) {
    console.error('Get saves error:', error);
    return NextResponse.json(
      { error: 'خطا در دریافت ذخیره شده‌ها' },
      { status: 500 }
    );
  }
}
