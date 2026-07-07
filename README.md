# هوش مصنوعی هاب

شبکه هوش مصنوعی متن‌باز جهان - پلتفرم اشتراک‌گذاری پرامپت‌ها و مهارت‌های هوش مصنوعی

## ویژگی‌ها

- ایجاد و اشتراک‌گذاری پرامپت‌ها
- سیستم نسخه‌سازی پیشرفته
- فورک و بهبود پرامپت‌ها
- تحلیل و بهبود با هوش مصنوعی
- سیستم امتیازدهی و نظرات
- دنبال کردن کاربران
- پیام‌رسانی real-time
- رابط کاربری RTL فارسی

## تکنولوژی‌ها

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- Shadcn UI
- Framer Motion
- MongoDB + Mongoose
- Socket.io
- OpenRouter API

## نصب و راه‌اندازی

### پیش‌نیازها

- Node.js 18+
- MongoDB Community Edition

### مراحل نصب

1. کلون کردن پروژه:
```bash
git clone <repository-url>
cd proprompt
```

2. نصب وابستگی‌ها:
```bash
npm install
```

3. تنظیم متغیرهای محیطی:
```bash
cp .env.example .env.local
```

4. ویرایش فایل `.env.local`:
```env
MONGODB_URI=mongodb://localhost:27017/ai_intelligence_hub
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d
OPENROUTER_API_KEY=your-openrouter-key
```

5. اجرای پروژه:
```bash
npm run dev
```

6. باز کردن مرورگر:
```
http://localhost:3000
```

## ساختار پروژه

```
/app
  /(auth)          # صفحات احراز هویت
  /(main)          # صفحات اصلی
  /api             # API routes

/components
  /ui              # کامپوننت‌های Shadcn
  /layout          # کامپوننت‌های لایوت
  /prompts         # کامپوننت‌های پرامپت
  /skills          # کامپوننت‌های مهارت
  /chat            # کامپوننت‌های چت
  /profile         # کامپوننت‌های پروفایل
  /common          # کامپوننت‌های مشترک

/lib               # کتابخانه‌ها (MongoDB, JWT, AI)
/models            # مدل‌های Mongoose
/actions           # Server Actions
/hooks             # Custom Hooks
/types             # TypeScript Types
```

## API Endpoints

### احراز هویت
- `POST /api/auth/register` - ثبت نام
- `POST /api/auth/login` - ورود
- `POST /api/auth/logout` - خروج
- `GET /api/auth/me` - دریافت کاربر جاری

### پرامپت‌ها
- `GET /api/prompts` - لیست پرامپت‌ها
- `POST /api/prompts` - ایجاد پرامپت
- `GET /api/prompts/[id]` - جزئیات پرامپت
- `PUT /api/prompts/[id]` - ویرایش پرامپت
- `DELETE /api/prompts/[id]` - حذف پرامپت

### مهارت‌ها
- `GET /api/skills` - لیست مهارت‌ها
- `POST /api/skills` - ایجاد مهارت
- `GET /api/skills/[id]` - جزئیات مهارت
- `PUT /api/skills/[id]` - ویرایش مهارت
- `DELETE /api/skills/[id]` - حذف مهارت

### اجتماعی
- `POST /api/social/like` - لایک/آنلایک
- `POST /api/social/save` - ذخیره/حذف ذخیره
- `POST /api/social/follow` - دنبال کردن/لغو دنبال کردن
- `GET /api/social/comment` - دریافت نظرات
- `POST /api/social/comment` - افزودن نظر

### چت
- `GET /api/chat` - لیست مکالمات
- `POST /api/chat` - ارسال پیام
- `GET /api/chat/[userId]` - دریافت پیام‌ها

### هوش مصنوعی
- `POST /api/ai/analyze` - تحلیل پرامپت
- `POST /api/ai/enhance` - بهبود پرامپت

## لایسنس

MIT License
