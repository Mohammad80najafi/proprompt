import { NextResponse } from 'next/server';
import { enhancePrompt } from '@/lib/ai';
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

    const { prompt } = await request.json();

    if (!prompt) {
      return NextResponse.json(
        { error: 'لطفا محتوای پرامپت را وارد کنید' },
        { status: 400 }
      );
    }

    const enhanced = await enhancePrompt(prompt);

    return NextResponse.json({ enhanced });
  } catch (error) {
    console.error('Enhance error:', error);
    return NextResponse.json(
      { error: 'خطا در بهبود پرامپت' },
      { status: 500 }
    );
  }
}
