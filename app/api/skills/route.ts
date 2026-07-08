import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Skill from '@/models/Skill';
import User from '@/models/User';
import { getUserFromToken } from '@/lib/jwt';

export async function GET(request: Request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('q');

    const query: Record<string, unknown> = {};

    if (search) {
      query.$text = { $search: search };
    }

    const skills = await Skill.find(query)
      .populate('creatorId', 'username avatar rank')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    const total = await Skill.countDocuments(query);

    return NextResponse.json({
      skills,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get skills error:', error);
    return NextResponse.json(
      { error: 'خطا در دریافت مهارت‌ها' },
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

    const { name, description, instructions, workflow, dependencies } = await request.json();

    if (!name || !description || !instructions) {
      return NextResponse.json(
        { error: 'لطفا تمام فیلدهای ضروری را پر کنید' },
        { status: 400 }
      );
    }

    const skill = await Skill.create({
      name,
      description,
      instructions,
      workflow: workflow || '',
      dependencies: dependencies || [],
      creatorId: user.userId,
    });

    return NextResponse.json(
      { skill },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create skill error:', error);
    return NextResponse.json(
      { error: 'خطا در ایجاد مهارت' },
      { status: 500 }
    );
  }
}
