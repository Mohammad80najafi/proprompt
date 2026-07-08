import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Skill from '@/models/Skill';
import User from '@/models/User';
import { getUserFromToken } from '@/lib/jwt';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const { id } = await params;

    const skill = await Skill.findById(id)
      .populate('creatorId', 'username avatar rank reputation')
      .lean();

    if (!skill) {
      return NextResponse.json(
        { error: 'مهارت یافت نشد' },
        { status: 404 }
      );
    }

    return NextResponse.json({ skill });
  } catch (error) {
    console.error('Get skill error:', error);
    return NextResponse.json(
      { error: 'خطا در دریافت مهارت' },
      { status: 500 }
    );
  }
}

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
    const { name, description, instructions, workflow, dependencies } = await request.json();

    const skill = await Skill.findById(id);
    if (!skill) {
      return NextResponse.json(
        { error: 'مهارت یافت نشد' },
        { status: 404 }
      );
    }

    if (skill.creatorId.toString() !== user.userId) {
      return NextResponse.json(
        { error: 'شما اجازه ویرایش این مهارت را ندارید' },
        { status: 403 }
      );
    }

    if (name) skill.name = name;
    if (description) skill.description = description;
    if (instructions) skill.instructions = instructions;
    if (workflow !== undefined) skill.workflow = workflow;
    if (dependencies !== undefined) skill.dependencies = dependencies;
    skill.version += 1;

    await skill.save();

    return NextResponse.json({ skill });
  } catch (error) {
    console.error('Update skill error:', error);
    return NextResponse.json(
      { error: 'خطا در بروزرسانی مهارت' },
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

    const skill = await Skill.findById(id);
    if (!skill) {
      return NextResponse.json(
        { error: 'مهارت یافت نشد' },
        { status: 404 }
      );
    }

    if (skill.creatorId.toString() !== user.userId) {
      return NextResponse.json(
        { error: 'شما اجازه حذف این مهارت را ندارید' },
        { status: 403 }
      );
    }

    await Skill.findByIdAndDelete(id);

    return NextResponse.json({ message: 'مهارت با موفقیت حذف شد' });
  } catch (error) {
    console.error('Delete skill error:', error);
    return NextResponse.json(
      { error: 'خطا در حذف مهارت' },
      { status: 500 }
    );
  }
}
