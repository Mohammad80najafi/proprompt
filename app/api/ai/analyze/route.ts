import { NextResponse } from 'next/server';
import { analyzePrompt } from '@/lib/ai';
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

    const analysis = await analyzePrompt(prompt);

    return NextResponse.json({ analysis });
  } catch (error) {
    console.error('Analyze error:', error);
    return NextResponse.json(
      { error: 'خطا در تحلیل پرامپت' },
      { status: 500 }
    );
  }
}
