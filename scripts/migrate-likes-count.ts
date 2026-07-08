import { connectDB } from '@/lib/mongodb';
import Prompt from '@/models/Prompt';
import Skill from '@/models/Skill';

async function migrateLikesCount() {
  await connectDB();

  // Migrate prompts
  const prompts = await Prompt.find({});
  for (const prompt of prompts) {
    await Prompt.findByIdAndUpdate(prompt._id, {
      likesCount: prompt.likes.length,
    });
    console.log(`Updated prompt "${prompt.title}": ${prompt.likes.length} likes`);
  }

  // Migrate skills
  const skills = await Skill.find({});
  for (const skill of skills) {
    await Skill.findByIdAndUpdate(skill._id, {
      likesCount: skill.likes.length,
    });
    console.log(`Updated skill "${skill.name}": ${skill.likes.length} likes`);
  }

  console.log('Migration complete!');
  process.exit(0);
}

migrateLikesCount().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
