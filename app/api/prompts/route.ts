import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Prompt from '@/models/Prompt';
import PromptVersion from '@/models/PromptVersion';
import User from '@/models/User';
import { getUserFromToken } from '@/lib/jwt';

export async function GET(request: Request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const category = searchParams.get('category');
    const sort = searchParams.get('sort') || 'newest';
    const search = searchParams.get('q');

    const query: Record<string, unknown> = {};

    if (category) {
      query.category = category;
    }

    if (search) {
      query.$text = { $search: search };
    }

    let sortOptions: Record<string, 1 | -1> = {};
    switch (sort) {
      case 'trending':
        sortOptions = { likesCount: -1, forkCount: -1, createdAt: -1 };
        break;
      case 'most_forked':
        sortOptions = { forkCount: -1 };
        break;
      case 'highest_rated':
        sortOptions = { rating: -1 };
        break;
      case 'newest':
      default:
        sortOptions = { createdAt: -1 };
    }

    const prompts = await Prompt.find(query)
      .populate('creatorId', 'username avatar rank')
      .sort(sortOptions)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    const total = await Prompt.countDocuments(query);

    return NextResponse.json({
      prompts,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get prompts error:', error);
    return NextResponse.json(
      { error: 'خطا در دریافت پرامپت‌ها' },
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

    const { title, description, content, images, category, tags } = await request.json();

    if (!title || !description || !content || !category) {
      return NextResponse.json(
        { error: 'لطفا تمام فیلدهای ضروری را پر کنید' },
        { status: 400 }
      );
    }

    const prompt = await Prompt.create({
      title,
      description,
      content,
      images: images || [],
      category,
      tags: tags || [],
      creatorId: user.userId,
      currentVersion: '0.0.0',
    });

    await PromptVersion.create({
      promptId: prompt._id,
      versionNumber: '0.0.0',
      content,
      changes: 'نسخه اولیه',
      authorId: user.userId,
    });

    return NextResponse.json(
      { prompt },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create prompt error:', error);
    return NextResponse.json(
      { error: 'خطا در ایجاد پرامپت' },
      { status: 500 }
    );
  }
}
