import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import ChangeRequest from '@/models/ChangeRequest';
import Prompt from '@/models/Prompt';
import PromptVersion from '@/models/PromptVersion';
import Message from '@/models/Message';
import { getUserFromToken } from '@/lib/jwt';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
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

    const { id } = await params;
    const { status } = await request.json();

    if (!['accepted', 'rejected'].includes(status)) {
      return NextResponse.json(
        { error: 'وضعیت نامعتبر است' },
        { status: 400 }
      );
    }

    const changeRequest = await ChangeRequest.findById(id).populate('promptId');
    if (!changeRequest) {
      return NextResponse.json(
        { error: 'درخواست تغییر یافت نشد' },
        { status: 404 }
      );
    }

    const prompt = changeRequest.promptId as any;
    if (prompt.creatorId.toString() !== user.userId) {
      return NextResponse.json(
        { error: 'شما اجازه تغییر این درخواست را ندارید' },
        { status: 403 }
      );
    }

    changeRequest.status = status;
    await changeRequest.save();

    if (status === 'accepted') {
      // Apply changes to the prompt
      const versionStr = String(prompt.currentVersion || '0.0.0');
      const parts = versionStr.split('.').map(Number);
      const [major, minor, patch] = parts.length === 3 ? parts : [0, 0, 0];
      const nextVersion = `${major}.${minor}.${patch + 1}`;

      await Prompt.findByIdAndUpdate(prompt._id, {
        title: changeRequest.newTitle,
        description: changeRequest.newDescription,
        content: changeRequest.newContent,
        currentVersion: nextVersion,
      });

      await PromptVersion.create({
        promptId: prompt._id,
        versionNumber: nextVersion,
        content: changeRequest.newContent,
        changes: `تغییرات پیشنهادی توسط کاربر اعمال شد`,
        authorId: user.userId,
      });

      // Notify requester
      const requester = await import('@/models/User').then(m => m.default.findById(changeRequest.requesterId));
      await Message.create({
        senderId: user.userId,
        receiverId: changeRequest.requesterId,
        content: `✅ درخواست تغییر شما برای پرامپت "${prompt.title}" پذیرفته شد.`,
      });
    } else {
      // Notify requester about rejection
      await Message.create({
        senderId: user.userId,
        receiverId: changeRequest.requesterId,
        content: `❌ درخواست تغییر شما برای پرامپت "${prompt.title}" رد شد.`,
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Update change request error:', error);
    return NextResponse.json(
      { error: 'خطا در بروزرسانی درخواست تغییر' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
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

    const { id } = await params;

    const changeRequest = await ChangeRequest.findById(id);
    if (!changeRequest) {
      return NextResponse.json(
        { error: 'درخواست تغییر یافت نشد' },
        { status: 404 }
      );
    }

    if (changeRequest.requesterId.toString() !== user.userId) {
      return NextResponse.json(
        { error: 'شما اجازه حذف این درخواست را ندارید' },
        { status: 403 }
      );
    }

    await ChangeRequest.findByIdAndDelete(id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete change request error:', error);
    return NextResponse.json(
      { error: 'خطا در حذف درخواست تغییر' },
      { status: 500 }
    );
  }
}
