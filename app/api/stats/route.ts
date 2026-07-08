import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Prompt from '@/models/Prompt';
import Skill from '@/models/Skill';
import User from '@/models/User';
import Like from '@/models/Like';

export async function GET() {
  try {
    await connectDB();

    const [totalPrompts, totalSkills, totalUsers, totalLikes] = await Promise.all([
      Prompt.countDocuments(),
      Skill.countDocuments(),
      User.countDocuments(),
      Like.countDocuments(),
    ]);

    const categoryCounts = await Prompt.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    const categories: Record<string, number> = {};
    categoryCounts.forEach((cat) => {
      categories[cat._id] = cat.count;
    });

    return NextResponse.json({
      stats: {
        totalPrompts,
        totalSkills,
        totalUsers,
        totalLikes,
      },
      categories,
    });
  } catch (error) {
    console.error('Get stats error:', error);
    return NextResponse.json(
      { error: 'خطا در دریافت آمار' },
      { status: 500 }
    );
  }
}
