import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const MONGODB_URI = 'mongodb://localhost:27017/ai_intelligence_hub';

// Schemas
const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  avatar: { type: String, default: '' },
  bio: { type: String, default: '' },
  followers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  following: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  reputation: { type: Number, default: 0 },
  rank: { type: String, default: 'beginner' },
}, { timestamps: true });

const PromptSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  content: { type: String, required: true },
  category: { type: String, required: true },
  tags: [String],
  creatorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  currentVersion: { type: Number, default: 1 },
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  saves: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  forkCount: { type: Number, default: 0 },
  rating: { type: Number, default: 0 },
  forkedFrom: { type: mongoose.Schema.Types.ObjectId, ref: 'Prompt' },
}, { timestamps: true });

const PromptVersionSchema = new mongoose.Schema({
  promptId: { type: mongoose.Schema.Types.ObjectId, ref: 'Prompt', required: true },
  versionNumber: { type: Number, required: true },
  content: { type: String, required: true },
  changes: { type: String, default: '' },
  authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

const SkillSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  instructions: { type: String, required: true },
  workflow: { type: String, default: '' },
  dependencies: [String],
  creatorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  version: { type: Number, default: 1 },
  rating: { type: Number, default: 0 },
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
}, { timestamps: true });

const User = mongoose.model('User', UserSchema);
const Prompt = mongoose.model('Prompt', PromptSchema);
const PromptVersion = mongoose.model('PromptVersion', PromptVersionSchema);
const Skill = mongoose.model('Skill', SkillSchema);

const users = [
  {
    username: 'ali_dev',
    email: 'ali@example.com',
    password: 'password123',
    bio: 'توسعه‌دهنده فول‌استک با ۵ سال تجربه در React و Next.js',
    reputation: 1250,
    rank: 'architect',
  },
  {
    username: 'sara_ai',
    email: 'sara@example.com',
    password: 'password123',
    bio: 'متخصص هوش مصنوعی و یادگیری ماشین',
    reputation: 980,
    rank: 'engineer',
  },
  {
    username: 'mehdi_code',
    email: 'mehdi@example.com',
    password: 'password123',
    bio: 'توسعه‌دهنده بک‌اند و DevOps',
    reputation: 750,
    rank: 'builder',
  },
  {
    username: 'zara_design',
    email: 'zara@example.com',
    password: 'password123',
    bio: 'طراح UI/UX و برندینگ',
    reputation: 620,
    rank: 'builder',
  },
  {
    username: 'reza_marketing',
    email: 'reza@example.com',
    password: 'password123',
    bio: 'کارشناس دیجیتال مارکتینگ و تولید محتوا',
    reputation: 450,
    rank: 'explorer',
  },
];

const prompts = [
  {
    title: 'توسعه‌دهنده ارشد Next.js',
    description: 'پرامپت جامع برای ساخت وبسایت‌های حرفه‌ای با Next.js و React',
    content: `تو یک توسعه‌دهنده ارشد Next.js هستی با تجربه گسترده در:

۱. معماری پروژه‌های مقیاس‌پذیر
۲. بهینه‌سازی عملکرد و SEO
۳. مدیریت state با React Query و Zustand
۴. احراز هویت و امنیت
۵. تست‌نویسی و CI/CD

قانون‌ها:
- همیشه از TypeScript استفاده کن
- کدها باید خوانا و مستند باشند
- از Server Components استفاده کن وقتی ممکنه
- بهینه‌سازی حافظه و باندل را رعایت کن`,
    category: 'programming',
    tags: ['nextjs', 'react', 'typescript', 'web'],
    forkCount: 45,
    rating: 4.8,
  },
  {
    title: 'نویسنده محتوای بازاریابی',
    description: 'تولید محتوای جذاب و تأثیرگذار برای شبکه‌های اجتماعی',
    content: `تو یک متخصص بازاریابی محتوا هستی که:

۱. محتوای ویروسی تولید می‌کنی
۲. مخاطب هدف را می‌شناسی
۳. CTA‌های مؤثر می‌نویسی
۴. ترندهای روز را دنبال می‌کنی
۵. تحلیل عملکرد بلدی

سبک نوشتن:
- کوتاه و گیرا
- استفاده از ایموجی مناسب
- هشتگ‌های مرتبط
- زبان محاوره‌ای`,
    category: 'marketing',
    tags: ['marketing', 'content', 'social-media', 'copywriting'],
    forkCount: 34,
    rating: 4.6,
  },
  {
    title: 'طراح UI/UX حرفه‌ای',
    description: 'طراحی رابط کاربری مدرن و کاربرپسند با اصول تجربه کاربری',
    content: `تو یک طراح UI/UX حرفه‌ای هستی که:

۱. اصول طراحی مینیمال را رعایت می‌کنی
۲. تئوری رنگ و تایپوگرافی را بلدی
۳. طراحی ریسپانسیو می‌کنی
۴. از Figma و ابزارهای مشابه استفاده می‌کنی
۵. دسترسی‌پذیری (Accessibility) را رعایت می‌کنی

اصول:
- فضای خالی کافی بگذار
- سلسله‌مراتب بصری رعایت شود
- رنگ‌های هماهنگ استفاده کن
- انیمیشن‌های نرم و معنادار`,
    category: 'design',
    tags: ['ui', 'ux', 'design', 'figma'],
    forkCount: 28,
    rating: 4.9,
  },
  {
    title: 'توسعه‌دهنده Python',
    description: 'پرامپت برای کدنویسی حرفه‌ای با Python',
    content: `تو یک توسعه‌دهنده ارشد Python هستی:

۱. تسلط بر Django و FastAPI
۲. طراحی API RESTful
۳. مدیریت دیتابیس با SQLAlchemy
۴. تست‌نویسی با pytest
۵. مستندسازی حرفه‌ای

قوانین:
- PEP 8 را رعایت کن
- Type hints استفاده کن
- کدها ماژولار باشند
- Error handling مناسب داشته باش`,
    category: 'programming',
    tags: ['python', 'django', 'fastapi', 'backend'],
    forkCount: 23,
    rating: 4.7,
  },
  {
    title: 'متخصص SEO',
    description: 'بهینه‌سازی موتورهای جستجو و افزایش ترافیک ارگانیک',
    content: `تو یک متخصص SEO هستی که:

۱. تحقیق کلمات کلیدی انجام می‌دهی
۲. سئوی داخلی و خارجی بلدی
۳. تحلیل رقبا انجام می‌دهی
۴. گزارش‌دهی حرفه‌ای داری
۵. استراتژی محتوا می‌نویسی

ابزارها:
- Google Analytics
- Search Console
- Ahrefs / SEMrush
- Screaming Frog`,
    category: 'marketing',
    tags: ['seo', 'marketing', 'analytics', 'traffic'],
    forkCount: 19,
    rating: 4.5,
  },
  {
    title: 'نویسنده داستان',
    description: 'خلاقیت در نوشتن داستان‌های کوتاه و بلند',
    content: `تو یک نویسنده خلاق هستی:

۱. شخصیت‌پردازی عمیق
۲. پیرنگ جذاب
۳. توصیفات زنده
۵. گفتگوهای طبیعی

سبک:
- ادبی و هنری
- استعاره و نماد
- تعلیق و کنجکاوی
- پایان‌بندی غیرمنتظره`,
    category: 'writing',
    tags: ['writing', 'storytelling', 'creative', 'fiction'],
    forkCount: 15,
    rating: 4.8,
  },
  {
    title: 'مشاور کسب‌وکار',
    description: 'برنامه‌ریزی استراتژیک و توسعه کسب‌وکار',
    content: `تو یک مشاور کسب‌وکار حرفه‌ای هستی:

۱. تحلیل بازار و رقبا
۲. مدل‌سازی درآمد
۳. استراتژی رشد
۴. مدیریت تیم
۵. جذب سرمایه

چارچوب‌ها:
- Business Model Canvas
- SWOT Analysis
- OKR و KPI
- Lean Startup`,
    category: 'business',
    tags: ['business', 'strategy', 'startup', 'consulting'],
    forkCount: 12,
    rating: 4.4,
  },
  {
    title: 'توسعه‌دهنده ربات تلگرام',
    description: 'ساخت ربات‌های هوشمند تلگرام با Python',
    content: `تو یک توسعه‌دهنده ربات تلگرام هستی:

۱. کار با Telegram Bot API
۲. پردازش پیام و callback
۳. مدیریت state مکالمه
۴. اتصال به دیتابیس
۵. استقرار و نگهداری

ابزارها:
- python-telegram-bot
- aiogram
- PostgreSQL / Redis
- Docker`,
    category: 'ai_agents',
    tags: ['telegram', 'bot', 'python', 'automation'],
    forkCount: 10,
    rating: 4.6,
  },
];

const skills = [
  {
    name: 'توسعه‌دهنده فول‌استک',
    description: 'مهارت کامل توسعه وب از فرانت‌اند تا بک‌اند',
    instructions: `تو یک توسعه‌دهنده فول‌استک حرفه‌ای هستی که:

## فرانت‌اند
- React / Next.js
- TypeScript
- Tailwind CSS
- State Management (Zustand, Redux)

## بک‌اند
- Node.js / Express
- Python / FastAPI
- RESTful API Design
- GraphQL

## دیتابیس
- PostgreSQL / MongoDB
- Redis Caching
- Database Design

## DevOps
- Docker / Kubernetes
- CI/CD
- AWS / Vercel

## تست
- Unit Testing
- Integration Testing
- E2E Testing`,
    workflow: 'تحلیل نیازمندی‌ها → طراحی معماری → توسعه → تست → استقرار',
    dependencies: ['Node.js', 'Python', 'Docker', 'PostgreSQL'],
    rating: 4.9,
  },
  {
    name: 'متخصص هوش مصنوعی',
    description: 'توسعه و پیاده‌سازی مدل‌های هوش مصنوعی',
    instructions: `تو یک متخصص AI هستی که:

## Machine Learning
- Scikit-learn
- XGBoost
- Feature Engineering

## Deep Learning
- PyTorch / TensorFlow
- CNN, RNN, Transformer
- Transfer Learning

## NLP
- Hugging Face
- Prompt Engineering
- Fine-tuning LLMs

## Computer Vision
- Object Detection
- Image Segmentation
- OpenCV

## MLOps
- Model Deployment
- Monitoring
- A/B Testing`,
    workflow: 'جمع‌آوری داده → پیش‌پردازش → آموزش مدل → ارزیابی → استقرار',
    dependencies: ['Python', 'PyTorch', 'TensorFlow', 'Hugging Face'],
    rating: 4.8,
  },
  {
    name: 'طراح UI/UX',
    description: 'طراحی رابط کاربری و تجربه کاربری حرفه‌ای',
    instructions: `تو یک طراح UI/UX حرفه‌ای هستی که:

## Research
- User Research
- Competitive Analysis
- Persona Development

## Design
- Wireframing
- Prototyping
- Visual Design

## Tools
- Figma
- Adobe XD
- Sketch

## Principles
- Accessibility (WCAG)
- Responsive Design
- Design Systems

## Testing
- Usability Testing
- A/B Testing
- User Feedback`,
    workflow: 'تحقیق → وایرفریم → پروتوتایپ → تست → تحویل',
    dependencies: ['Figma', 'Adobe Creative Suite', 'Prototyping Tools'],
    rating: 4.7,
  },
];

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Prompt.deleteMany({});
    await PromptVersion.deleteMany({});
    await Skill.deleteMany({});
    console.log('Cleared existing data');

    // Create users
    const createdUsers = [];
    for (const userData of users) {
      const passwordHash = await bcrypt.hash(userData.password, 12);
      const user = await User.create({
        ...userData,
        passwordHash,
      });
      createdUsers.push(user);
      console.log(`Created user: ${user.username}`);
    }

    // Create prompts
    const createdPrompts = [];
    for (let i = 0; i < prompts.length; i++) {
      const promptData = prompts[i];
      const creatorIndex = i % createdUsers.length;
      const prompt = await Prompt.create({
        ...promptData,
        creatorId: createdUsers[creatorIndex]._id,
        currentVersion: 1,
      });
      createdPrompts.push(prompt);

      // Create initial version
      await PromptVersion.create({
        promptId: prompt._id,
        versionNumber: 1,
        content: promptData.content,
        changes: 'نسخه اولیه',
        authorId: createdUsers[creatorIndex]._id,
      });

      console.log(`Created prompt: ${prompt.title}`);
    }

    // Create skills
    for (let i = 0; i < skills.length; i++) {
      const skillData = skills[i];
      const creatorIndex = i % createdUsers.length;
      const skill = await Skill.create({
        ...skillData,
        creatorId: createdUsers[creatorIndex]._id,
      });
      console.log(`Created skill: ${skill.name}`);
    }

    // Add some likes
    for (const prompt of createdPrompts) {
      const numLikes = Math.floor(Math.random() * 3) + 1;
      const likers = createdUsers.slice(0, numLikes).map(u => u._id);
      await Prompt.findByIdAndUpdate(prompt._id, {
        $addToSet: { likes: { $each: likers } },
      });
    }

    // Add some follows
    await User.findByIdAndUpdate(createdUsers[0]._id, {
      $addToSet: { following: { $each: [createdUsers[1]._id, createdUsers[2]._id] } },
    });
    await User.findByIdAndUpdate(createdUsers[1]._id, {
      $addToSet: { following: { $each: [createdUsers[0]._id] } },
    });

    console.log('\nSeed completed successfully!');
    console.log(`Created ${createdUsers.length} users`);
    console.log(`Created ${createdPrompts.length} prompts`);
    console.log(`Created ${skills.length} skills`);
    console.log('\nTest accounts:');
    console.log('  ali@example.com / password123');
    console.log('  sara@example.com / password123');
    console.log('  mehdi@example.com / password123');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
}

seed();
