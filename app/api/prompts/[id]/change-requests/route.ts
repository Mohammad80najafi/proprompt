import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import ChangeRequest from '@/models/ChangeRequest';
import Prompt from '@/models/Prompt';
import Message from '@/models/Message';
import { getUserFromToken } from '@/lib/jwt';

export async function POST(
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
    const { newTitle, newDescription, newContent } = await request.json();

    const originalPrompt = await Prompt.findById(id);
    if (!originalPrompt) {
      return NextResponse.json(
        { error: 'پرامپت یافت نشد' },
        { status: 404 }
      );
    }

    // Check if user is the owner
    if (originalPrompt.creatorId.toString() === user.userId) {
      return NextResponse.json(
        { error: 'شما نمی‌توانید برای پرامپت خود درخواست تغییر ارسال کنید' },
        { status: 400 }
      );
    }

    // Check for existing pending request
    const existingRequest = await ChangeRequest.findOne({
      promptId: id,
      requesterId: user.userId,
      status: 'pending',
    });
    if (existingRequest) {
      return NextResponse.json(
        { error: 'شما قبلاً یک درخواست تغییر برای این پرامپت ارسال کرده‌اید' },
        { status: 400 }
      );
    }

    const changeRequest = await ChangeRequest.create({
      promptId: id,
      requesterId: user.userId,
      originalTitle: originalPrompt.title,
      newTitle: newTitle || originalPrompt.title,
      originalDescription: originalPrompt.description,
      newDescription: newDescription || originalPrompt.description,
      originalContent: originalPrompt.content,
      newContent: newContent || originalPrompt.content,
      status: 'pending',
    });

    // Send notification message to prompt owner
    const requester = await import('@/models/User').then(m => m.default.findById(user.userId));
    const notificationContent = `🔄 درخواست تغییر جدید
کاربر ${requester?.username || 'ناشناس'} درخواست تغییراتی برای پرامپت "${originalPrompt.title}" ارسال کرده است.

تغییرات عنوان: ${newTitle !== originalPrompt.title ? `"${originalPrompt.title}" → "${newTitle}"` : 'بدون تغییر'}
تغییرات محتوا: ${newContent !== originalPrompt.content ? 'دارد' : 'بدون تغییر'}

برای مشاهده جزئیات و پذیرش/رد درخواست به بخش درخواست‌های تغییر مراجعه کنید.`;

    await Message.create({
      senderId: user.userId,
      receiverId: originalPrompt.creatorId,
      content: notificationContent,
    });

    return NextResponse.json(
      { changeRequestId: changeRequest._id },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create change request error:', error);
    return NextResponse.json(
      { error: 'خطا در ایجاد درخواست تغییر' },
      { status: 500 }
    );
  }
}

export async function GET(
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

    const changeRequests = await ChangeRequest.find({ promptId: id })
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
