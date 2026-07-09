import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import ChangeRequest from '@/models/ChangeRequest';
import { getUserFromToken } from '@/lib/jwt';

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

    // Get prompts owned by the user
    const Prompt = (await import('@/models/Prompt')).default;
    const ownedPrompts = await Prompt.find({ creatorId: user.userId }).select('_id').lean();
    const ownedPromptIds = ownedPrompts.map((p: any) => p._id);

    // Get change requests where user is either the owner or the requester
    const changeRequests = await ChangeRequest.find({
      $or: [
        { promptId: { $in: ownedPromptIds } },
        { requesterId: user.userId },
      ],
    })
      .populate('promptId', 'title')
      .populate('requesterId', 'username avatar')
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ changeRequests });
  } catch (error) {
    console.error('Get change requests error:', error);
    return NextResponse.json(
      { error: 'خطا در دریافت درخواست‌های تغییر' },
      { status: 500 }
    );
  }
}
