import { NextResponse } from 'next/server';
import { removeAuthCookie } from '@/lib/jwt';

export async function POST() {
  try {
    await removeAuthCookie();

    return NextResponse.json({ message: 'با موفقیت خارج شدید' });
  } catch (error) {
    console.error('Logout error:', error);
    return NextResponse.json(
      { error: 'خطا در خروج' },
      { status: 500 }
    );
  }
}
