'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import Link from 'next/link';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  Sparkles,
  GitFork,
  Star,
  Users,
  ArrowLeft,
  ArrowUpRight,
  Zap,
  Code,
  Plus,
  TrendingUp,
  Clock,
  Bookmark,
  Rocket,
  Brain,
  Wand2,
  Layers,
  ChevronLeft,
  ChevronRight,
  Flame,
  Trophy,
  Eye,
  ArrowRight,
  Check,
  MessageSquare,
  Shield,
  Globe,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAuth } from '@/contexts/AuthContext';
import PromptCard from '@/components/prompts/PromptCard';

const features = [
  {
    icon: Code,
    title: 'ایجاد پرامپت',
    description: 'پرامپت‌های خود را ایجاد و با جامعه به اشتراک بگذارید',
    color: '#3b82f6',
  },
  {
    icon: GitFork,
    title: 'فورک و بهبود',
    description: 'پرامپت‌های دیگران را فورک کنید و بهترشان کنید',
    color: '#a855f7',
  },
  {
    icon: Star,
    title: 'امتیازدهی',
    description: 'پرامپت‌ها را امتیازدهی کنید و بهترین‌ها را کشف کنید',
    color: '#eab308',
  },
  {
    icon: Users,
    title: 'دنبال کردن',
    description: 'خالقان محبوب خود را دنبال کنید',
    color: '#22c55e',
  },
  {
    icon: Brain,
    title: 'تحلیل AI',
    description: 'پرامپت‌های خود را با هوش مصنوعی تحلیل و بهبود دهید',
    color: '#ec4899',
  },
  {
    icon: Layers,
    title: 'نسخه‌سازی',
    description: 'تاریخچه کامل تغییرات هر پرامپت را مشاهده کنید',
    color: '#f97316',
  },
];

const categoryMetadata = [
  { id: 'programming', label: 'برنامه‌نویسی', icon: Code, color: '#3b82f6' },
  { id: 'marketing', label: 'بازاریابی', icon: TrendingUp, color: '#22c55e' },
  { id: 'writing', label: 'نوشتن', icon: Wand2, color: '#a855f7' },
  { id: 'design', label: 'طراحی', icon: Sparkles, color: '#ec4899' },
  { id: 'business', label: 'کسب‌وکار', icon: Rocket, color: '#f97316' },
  { id: 'ai_agents', label: 'عامل‌های AI', icon: Brain, color: '#eab308' },
];

interface Prompt {
  _id: string;
  title: string;
  description: string;
  images?: string[];
  category: string;
  creatorId: {
    username: string;
    avatar: string;
  };
  likes: string[];
  forkCount: number;
  rating: number;
  createdAt: string;
}

interface PlatformStats {
  totalPrompts: number;
  totalSkills: number;
  totalUsers: number;
  totalLikes: number;
}

interface CategoryCount {
  id: string;
  label: string;
  icon: typeof Code;
  color: string;
  count: number;
}

export default function HomePage() {
  const { user, loading: authLoading } = useAuth();
  const [trendingPrompts, setTrendingPrompts] = useState<Prompt[]>([]);
  const [newestPrompts, setNewestPrompts] = useState<Prompt[]>([]);
  const [platformStats, setPlatformStats] = useState<PlatformStats | null>(
    null
  );
  const [categoryCounts, setCategoryCounts] = useState<CategoryCount[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [trendingRes, newestRes, statsRes] = await Promise.all([
        fetch('/api/prompts?sort=trending&limit=12'),
        fetch('/api/prompts?sort=newest&limit=12'),
        fetch('/api/stats'),
      ]);
      const [trendingData, newestData, statsData] = await Promise.all([
        trendingRes.json(),
        newestRes.json(),
        statsRes.json(),
      ]);
      setTrendingPrompts(trendingData.prompts || []);
      setNewestPrompts(newestData.prompts || []);
      if (statsData.stats) {
        setPlatformStats(statsData.stats);
        const counts = categoryMetadata.map((cat) => ({
          ...cat,
          count: statsData.categories[cat.id] || 0,
        }));
        setCategoryCounts(counts);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        fetchData();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [fetchData]);

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="relative w-10 h-10">
            <div className="absolute inset-0 border-2 border-[#6366f1]/20 rounded-full" />
            <div className="absolute inset-0 border-2 border-[#6366f1] border-t-transparent rounded-full animate-spin" />
          </div>
        </div>
      </div>
    );
  }

  if (user) {
    return (
      <Dashboard
        user={user}
        trendingPrompts={trendingPrompts}
        newestPrompts={newestPrompts}
        loading={loading}
      />
    );
  }

  return (
    <LandingPage
      features={features}
      categories={categoryCounts}
      platformStats={platformStats}
      trendingPrompts={trendingPrompts}
      newestPrompts={newestPrompts}
      loading={loading}
    />
  );
}

/* ─── Landing Page ─── */

interface LandingPageProps {
  features: typeof features;
  categories: CategoryCount[];
  platformStats: PlatformStats | null;
  trendingPrompts: Prompt[];
  newestPrompts: Prompt[];
  loading: boolean;
}

function LandingPage({
  features,
  categories,
  platformStats,
  trendingPrompts,
  newestPrompts,
  loading,
}: LandingPageProps) {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroOpacity = useTransform(scrollYProgress, [0, 1], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, 0.95]);

  return (
    <div className="relative">
      {/* ═══════════════════════════════════════════════════════════════
          HERO SECTION
          ═══════════════════════════════════════════════════════════════ */}
      <motion.section
        ref={heroRef}
        style={{ opacity: heroOpacity, scale: heroScale }}
        className="relative min-h-[92vh] flex items-center justify-center overflow-hidden -mx-4 sm:mx-0 px-4 sm:px-0"
      >
        {/* Mesh gradient background */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-[#6366f1]/10 rounded-full blur-[120px]" />
          <div className="absolute bottom-[-10%] right-[-5%] w-[500px] h-[500px] bg-[#a855f7]/8 rounded-full blur-[100px]" />
          <div className="absolute top-[30%] left-[40%] w-[300px] h-[300px] bg-[#ec4899]/5 rounded-full blur-[80px]" />
        </div>

        {/* Subtle grid */}
        <div
          className="absolute inset-0 opacity-[0.02]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
            backgroundSize: '80px 80px',
          }}
        />

        {/* Radial fade overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,#0a0a0a_70%)]" />

        <div className="relative z-10 text-center max-w-5xl mx-auto">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/10 bg-white/5 backdrop-blur-sm mb-8"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
            </span>
            <span className="text-xs text-gray-300">
              بیش از {platformStats?.totalPrompts?.toLocaleString('fa-IR') || '۰'} پرامپت منتشر شده
            </span>
          </motion.div>

          {/* Main heading */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="text-5xl sm:text-7xl md:text-8xl font-black text-white mb-6 leading-[1.05] tracking-tight"
          >
            پرامپت‌هایتان را
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#6366f1] via-[#a855f7] to-[#ec4899]">
              به سطح بعدی
            </span>
            <br />
            ببرید
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="text-lg sm:text-xl text-gray-400 max-w-2xl mx-auto mb-12 leading-relaxed"
          >
            جامعه متن‌باز هوش مصنوعی؛ ایجاد کنید، فورک کنید، بهبود دهید و
            با هزاران خالق به اشتراک بگذارید
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
          >
            <Link href="/register">
              <Button
                size="lg"
                className="bg-[#6366f1] hover:bg-[#5558e6] text-white px-10 h-14 text-base font-semibold rounded-2xl shadow-xl shadow-[#6366f1]/25 hover:shadow-[#6366f1]/35 transition-all duration-300"
              >
                شروع رایگان
                <ArrowLeft className="w-5 h-5 mr-2" />
              </Button>
            </Link>
            <Link href="/explore">
              <Button
                size="lg"
                variant="outline"
                className="border-white/10 text-white hover:bg-white/5 px-10 h-14 text-base font-medium rounded-2xl transition-all duration-300"
              >
                کاوش پرامپت‌ها
              </Button>
            </Link>
          </motion.div>

          {/* Hero visual - Code prompt preview */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="relative max-w-3xl mx-auto"
          >
            {/* Glow behind card */}
            <div className="absolute -inset-1 bg-gradient-to-r from-[#6366f1]/20 via-[#a855f7]/20 to-[#ec4899]/20 rounded-3xl blur-xl opacity-50" />

            {/* Main preview card */}
            <div className="relative bg-[#111111]/90 backdrop-blur-xl border border-white/10 rounded-3xl p-6 sm:p-8 overflow-hidden">
              {/* Window dots */}
              <div className="flex items-center gap-2 mb-5">
                <div className="w-3 h-3 rounded-full bg-red-500/80" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                <div className="w-3 h-3 rounded-full bg-green-500/80" />
                <div className="flex-1 text-center">
                  <span className="text-xs text-gray-600 font-mono">prompt.txt</span>
                </div>
              </div>

              {/* Code content */}
              <div className="font-mono text-sm leading-relaxed space-y-3">
                <div className="flex gap-3">
                  <span className="text-gray-600 select-none">1</span>
                  <span className="text-[#a855f7]">You are</span>{' '}
                  <span className="text-white">a senior frontend developer</span>
                </div>
                <div className="flex gap-3">
                  <span className="text-gray-600 select-none">2</span>
                  <span className="text-gray-500">{'  '}expert in React, Next.js, and Tailwind CSS.</span>
                </div>
                <div className="flex gap-3">
                  <span className="text-gray-600 select-none">3</span>
                  <span className="text-gray-500">{'  '}Follow best practices and write clean code.</span>
                </div>
                <div className="flex gap-3">
                  <span className="text-gray-600 select-none">4</span>
                  <span className="text-gray-500">{'  '}Always use TypeScript and proper error handling.</span>
                </div>
                <div className="flex gap-3">
                  <span className="text-gray-600 select-none">5</span>
                  <span className="text-gray-500">{'  '}Output production-ready code with comments.</span>
                </div>
              </div>

              {/* Bottom stats bar */}
              <div className="mt-6 pt-5 border-t border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1.5 text-xs text-gray-500">
                    <Star className="w-3.5 h-3.5 text-yellow-500" />
                    <span>4.9</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-gray-500">
                    <GitFork className="w-3.5 h-3.5 text-[#6366f1]" />
                    <span>128</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-gray-500">
                    <Heart className="w-3.5 h-3.5 text-red-500" />
                    <span>2.4k</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Avatar className="w-6 h-6">
                    <AvatarFallback className="bg-[#6366f1] text-white text-[10px]">A</AvatarFallback>
                  </Avatar>
                  <span className="text-xs text-gray-500">ali_dev</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.section>

      {/* ═══════════════════════════════════════════════════════════════
          SOCIAL PROOF BAR
          ═══════════════════════════════════════════════════════════════ */}
      <section className="py-16 border-y border-white/5">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 sm:gap-12">
          {[
            {
              value: platformStats?.totalPrompts || 0,
              label: 'پرامپت',
              icon: Sparkles,
              color: '#6366f1',
            },
            {
              value: platformStats?.totalSkills || 0,
              label: 'مهارت',
              icon: Zap,
              color: '#a855f7',
            },
            {
              value: platformStats?.totalUsers || 0,
              label: 'کاربر فعال',
              icon: Users,
              color: '#22c55e',
            },
            {
              value: platformStats?.totalLikes || 0,
              label: 'لایک',
              icon: Star,
              color: '#eab308',
            },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="text-center"
            >
              <div
                className="inline-flex items-center justify-center w-12 h-12 rounded-2xl mb-3"
                style={{ backgroundColor: `${stat.color}12` }}
              >
                <stat.icon className="w-5 h-5" style={{ color: stat.color }} />
              </div>
              <p className="text-3xl sm:text-4xl font-black text-white">
                {stat.value.toLocaleString('fa-IR')}
              </p>
              <p className="text-sm text-gray-500 mt-1">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          HOW IT WORKS
          ═══════════════════════════════════════════════════════════════ */}
      <section className="py-24">
        <div className="text-center mb-16">
          <motion.span
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="inline-block text-xs font-semibold text-[#6366f1] uppercase tracking-widest mb-4"
          >
            چگونه کار می‌کند
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl sm:text-4xl font-black text-white mb-4"
          >
            در سه مرحله ساده شروع کنید
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-gray-500 max-w-md mx-auto"
          >
            ایجاد، به اشتراک‌گذاری و بهبود پرامپت‌ها هرگز اینقدر آسان نبوده
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
          {/* Connecting line */}
          <div className="hidden md:block absolute top-16 left-[20%] right-[20%] h-px bg-gradient-to-r from-[#6366f1]/30 via-[#a855f7]/30 to-[#ec4899]/30" />

          {[
            {
              step: '۰۱',
              icon: Code,
              title: 'ایجاد کنید',
              description: 'پرامپت خود را بنویسید و با جامعه به اشتراک بگذارید',
              color: '#6366f1',
            },
            {
              step: '۰۲',
              icon: GitFork,
              title: 'فورک کنید',
              description: 'پرامپت‌های دیگران را فورک کنید و تغییرات خود را اعمال کنید',
              color: '#a855f7',
            },
            {
              step: '۰۳',
              icon: Rocket,
              title: 'بهبود دهید',
              description: 'با کمک جامعه، پرامپت‌ها را بهتر و حرفه‌ای‌تر کنید',
              color: '#ec4899',
            },
          ].map((item, i) => (
            <motion.div
              key={item.step}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="relative text-center group"
            >
              {/* Step number */}
              <div className="relative z-10 inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#111111] border border-white/10 mb-6 group-hover:border-white/20 transition-colors">
                <item.icon className="w-7 h-7" style={{ color: item.color }} />
              </div>
              <span
                className="block text-xs font-bold uppercase tracking-widest mb-2"
                style={{ color: item.color }}
              >
                {item.step}
              </span>
              <h3 className="text-lg font-bold text-white mb-2">{item.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed max-w-xs mx-auto">
                {item.description}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          FEATURES BENTO GRID
          ═══════════════════════════════════════════════════════════════ */}
      <section className="py-24">
        <div className="text-center mb-16">
          <motion.span
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="inline-block text-xs font-semibold text-[#a855f7] uppercase tracking-widest mb-4"
          >
            امکانات
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl sm:text-4xl font-black text-white mb-4"
          >
            چرا ProPrompt؟
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-gray-500 max-w-md mx-auto"
          >
            ابزارهایی که برای حرفه‌ای شدن نیاز دارید
          </motion.p>
        </div>

        {/* Bento grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            const isLarge = index === 0 || index === 3;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.08 }}
                className={isLarge ? 'sm:col-span-2 lg:col-span-1' : ''}
              >
                <div className="group relative bg-[#111111] border border-white/5 rounded-2xl p-6 hover:border-white/10 transition-all duration-300 h-full overflow-hidden">
                  {/* Hover glow */}
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                    style={{
                      background: `radial-gradient(circle at 30% 30%, ${feature.color}08, transparent 60%)`,
                    }}
                  />

                  <div className="relative">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                      style={{ backgroundColor: `${feature.color}12` }}
                    >
                      <Icon className="w-6 h-6" style={{ color: feature.color }} />
                    </div>
                    <h3 className="text-lg font-bold text-white mb-2 group-hover:text-[#6366f1] transition-colors">
                      {feature.title}
                    </h3>
                    <p className="text-sm text-gray-500 leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          CATEGORIES
          ═══════════════════════════════════════════════════════════════ */}
      <section className="py-24">
        <div className="text-center mb-12">
          <motion.span
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="inline-block text-xs font-semibold text-[#ec4899] uppercase tracking-widest mb-4"
          >
            دسته‌بندی‌ها
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl sm:text-4xl font-black text-white"
          >
            در هر حوزه‌ای پرامپت پیدا کنید
          </motion.h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {categories.map((cat, index) => {
            const Icon = cat.icon;
            return (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.06 }}
              >
                <Link href={`/explore?category=${cat.id}`}>
                  <div className="group relative bg-[#111111] border border-white/5 rounded-2xl p-5 text-center hover:border-white/15 transition-all duration-300 cursor-pointer overflow-hidden">
                    {/* Hover gradient */}
                    <div
                      className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                      style={{
                        background: `radial-gradient(circle at center, ${cat.color}10, transparent 70%)`,
                      }}
                    />

                    <div className="relative">
                      <Icon
                        className="w-8 h-8 mx-auto mb-3 transition-colors duration-300"
                        style={{ color: `${cat.color}90` }}
                      />
                      <p className="text-sm font-semibold text-white mb-1">
                        {cat.label}
                      </p>
                      <p className="text-xs text-gray-600">
                        {cat.count.toLocaleString('fa-IR')} پرامپت
                      </p>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          TRENDING PROMPTS
          ═══════════════════════════════════════════════════════════════ */}
      <section className="py-24">
        <div className="flex items-center justify-between mb-10">
          <div>
            <motion.span
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="inline-block text-xs font-semibold text-orange-400 uppercase tracking-widest mb-2"
            >
              پرطرفدار
            </motion.span>
            <motion.h2
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-2xl sm:text-3xl font-black text-white"
            >
              محبوب‌ترین این هفته
            </motion.h2>
          </div>
          <Link
            href="/explore?sort=trending"
            className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-white transition-colors group"
          >
            مشاهده همه
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-[#111111] border border-white/5 rounded-2xl overflow-hidden animate-pulse"
              >
                <div className="h-40 bg-white/[0.03]" />
                <div className="p-5">
                  <div className="h-3 bg-white/5 rounded w-1/3 mb-3" />
                  <div className="h-5 bg-white/5 rounded w-2/3 mb-2" />
                  <div className="h-3 bg-white/5 rounded w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : trendingPrompts.length === 0 ? (
          <div className="bg-[#111111] border border-white/5 rounded-2xl p-16 text-center">
            <Flame className="w-12 h-12 mx-auto mb-4 text-gray-600" />
            <p className="text-gray-400 text-lg">هنوز پرامپتی وجود ندارد</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {trendingPrompts.slice(0, 6).map((prompt, index) => (
              <motion.div
                key={prompt._id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.08 }}
              >
                <PromptCard
                  id={prompt._id}
                  title={prompt.title}
                  description={prompt.description}
                  images={prompt.images}
                  category={prompt.category}
                  creator={prompt.creatorId}
                  rating={prompt.rating}
                  likes={prompt.likes.length}
                  forks={prompt.forkCount}
                  index={index}
                />
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          TESTIMONIALS / TRUST
          ═══════════════════════════════════════════════════════════════ */}
      <section className="py-24">
        <div className="text-center mb-16">
          <motion.span
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="inline-block text-xs font-semibold text-green-400 uppercase tracking-widest mb-4"
          >
            اعتماد جامعه
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl sm:text-4xl font-black text-white"
          >
            توسط هزاران خالق استفاده می‌شود
          </motion.h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              quote: 'ProPrompt نحوه مدیریت پرامپت‌های من را متحول کرد. قابلیت فورک و نسخه‌سازی فوق‌العاده است.',
              author: 'سارا محمدی',
              role: 'مهندس AI',
              avatar: 'S',
              color: '#6366f1',
            },
            {
              quote: 'جامعه فعال ProPrompt باعث شده پرامپت‌هایم هر روز بهتر شوند. تحلیل AI واقعاً کاربردی است.',
              author: 'علی رضایی',
              role: 'توسعه‌دهنده فرانت‌اند',
              avatar: 'A',
              color: '#a855f7',
            },
            {
              quote: 'بهترین پلتفرم برای به اشتراک‌گذاری پرامپت‌ها. رابط کاربری زیبا و تجربه کاربری عالی.',
              author: 'نیلوفر احمدی',
              role: 'طراح UX',
              avatar: 'N',
              color: '#ec4899',
            },
          ].map((testimonial, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="bg-[#111111] border border-white/5 rounded-2xl p-6 hover:border-white/10 transition-all duration-300"
            >
              <div className="flex items-center gap-1 mb-4">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                ))}
              </div>
              <p className="text-sm text-gray-300 leading-relaxed mb-6">
                &ldquo;{testimonial.quote}&rdquo;
              </p>
              <div className="flex items-center gap-3">
                <Avatar className="w-10 h-10">
                  <AvatarFallback
                    className="text-white text-sm font-bold"
                    style={{ backgroundColor: `${testimonial.color}30` }}
                  >
                    {testimonial.avatar}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-semibold text-white">{testimonial.author}</p>
                  <p className="text-xs text-gray-500">{testimonial.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          FINAL CTA
          ═══════════════════════════════════════════════════════════════ */}
      <section className="py-24">
        <div className="relative bg-[#111111] border border-white/5 rounded-3xl overflow-hidden">
          {/* Background effects */}
          <div className="absolute inset-0">
            <div className="absolute top-0 right-0 w-80 h-80 bg-[#6366f1]/8 rounded-full blur-[100px]" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#a855f7]/6 rounded-full blur-[80px]" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-[#ec4899]/4 rounded-full blur-[60px]" />
          </div>

          {/* Grid pattern */}
          <div
            className="absolute inset-0 opacity-[0.02]"
            style={{
              backgroundImage:
                'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
              backgroundSize: '40px 40px',
            }}
          />

          <div className="relative px-6 py-20 sm:py-24 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#6366f1] to-[#a855f7] flex items-center justify-center mx-auto mb-6 shadow-xl shadow-[#6366f1]/20">
                <Rocket className="w-7 h-7 text-white" />
              </div>
              <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">
                آماده‌اید شروع کنید؟
              </h2>
              <p className="text-gray-400 mb-10 max-w-lg mx-auto text-lg">
                همین الان به جامعه بپیوندید و پرامپت‌های خود را به اشتراک بگذارید
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link href="/register">
                  <Button
                    size="lg"
                    className="bg-[#6366f1] hover:bg-[#5558e6] text-white px-10 h-14 text-base font-semibold rounded-2xl shadow-xl shadow-[#6366f1]/25 hover:shadow-[#6366f1]/35 transition-all duration-300"
                  >
                    شروع رایگان
                    <ArrowLeft className="w-5 h-5 mr-2" />
                  </Button>
                </Link>
                <Link href="/explore">
                  <Button
                    size="lg"
                    variant="ghost"
                    className="text-gray-400 hover:text-white text-base h-14"
                  >
                    کاوش بدون ثبت‌نام
                  </Button>
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}

/* ─── Dashboard ─── */

interface DashboardProps {
  user: {
    id: string;
    username: string;
    avatar?: string;
    rank: string;
    reputation: number;
  };
  trendingPrompts: Prompt[];
  newestPrompts: Prompt[];
  loading: boolean;
}

function Dashboard({
  user,
  trendingPrompts,
  newestPrompts,
  loading,
}: DashboardProps) {
  const [tab, setTab] = useState<'newest' | 'trending'>('newest');
  const scrollRef = useRef<HTMLDivElement>(null);

  const rankLabels: Record<string, string> = {
    beginner: 'مبتدی',
    explorer: 'کاوشگر',
    builder: 'سازنده',
    engineer: 'مهندس',
    architect: 'معمار',
    ai_master: 'استاد AI',
  };

  const rankColors: Record<string, string> = {
    beginner: '#6b7280',
    explorer: '#3b82f6',
    builder: '#22c55e',
    engineer: '#a855f7',
    architect: '#f97316',
    ai_master: '#eab308',
  };

  const prompts = tab === 'newest' ? newestPrompts : trendingPrompts;

  return (
    <div className="space-y-6 px-1 sm:px-0">
      {/* ── Welcome ── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative bg-[#111111] border border-white/5 rounded-2xl p-5 sm:p-6 overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-48 h-48 bg-[#6366f1]/5 rounded-full blur-[60px]" />
        <div className="relative flex items-center gap-4">
          <Avatar className="w-14 h-14 border-2 border-white/10">
            <AvatarImage src={user.avatar} />
            <AvatarFallback
              className="text-white text-base font-bold"
              style={{ backgroundColor: `${rankColors[user.rank]}30` }}
            >
              {user.username[0].toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <h1 className="text-lg sm:text-xl font-bold text-white truncate">
              سلام {user.username}
            </h1>
            <div className="flex items-center gap-2 mt-1">
              <span
                className="text-xs font-medium px-2 py-0.5 rounded-md"
                style={{
                  color: rankColors[user.rank],
                  backgroundColor: `${rankColors[user.rank]}15`,
                }}
              >
                {rankLabels[user.rank]}
              </span>
              <span className="text-xs text-gray-500">
                امتیاز {user.reputation.toLocaleString('fa-IR')}
              </span>
            </div>
          </div>
          <Link href="/create/prompt" className="flex-shrink-0">
            <Button
              size="sm"
              className="bg-[#6366f1] hover:bg-[#5558e6] text-white text-sm rounded-xl px-4"
            >
              <Plus className="w-4 h-4 ml-1.5" />
              جدید
            </Button>
          </Link>
        </div>
      </motion.div>

      {/* ── Quick Actions ── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        ref={scrollRef}
        className="flex gap-2.5 overflow-x-auto pb-1 scrollbar-none"
      >
        {[
          {
            href: '/create/prompt',
            label: 'ایجاد پرامپت',
            icon: Plus,
            color: '#3b82f6',
          },
          {
            href: '/create/skill',
            label: 'ایجاد مهارت',
            icon: Zap,
            color: '#a855f7',
          },
          {
            href: '/explore',
            label: 'کاوش',
            icon: Sparkles,
            color: '#22c55e',
          },
          {
            href: '/saved',
            label: 'ذخیره‌ها',
            icon: Bookmark,
            color: '#f97316',
          },
          {
            href: '/following',
            label: 'دنبال‌شده‌ها',
            icon: Users,
            color: '#ec4899',
          },
          {
            href: '/messages',
            label: 'پیام‌ها',
            icon: MessageSquare,
            color: '#eab308',
          },
        ].map((action) => (
          <Link key={action.href} href={action.href}>
            <div className="flex-shrink-0 flex items-center gap-2.5 bg-[#111111] border border-white/5 rounded-xl px-4 py-2.5 hover:border-white/10 transition-all cursor-pointer group">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: `${action.color}12` }}
              >
                <action.icon
                  className="w-4 h-4"
                  style={{ color: action.color }}
                />
              </div>
              <span className="text-sm text-gray-400 group-hover:text-white transition-colors whitespace-nowrap">
                {action.label}
              </span>
            </div>
          </Link>
        ))}
      </motion.div>

      {/* ── Tabs + Content ── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-1 bg-[#111111] border border-white/5 rounded-xl p-1">
            {[
              { id: 'trending' as const, label: 'پرطرفدار', icon: TrendingUp },
              { id: 'newest' as const, label: 'جدیدترین', icon: Clock },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  tab === t.id
                    ? 'bg-[#6366f1] text-white'
                    : 'text-gray-500 hover:text-white'
                }`}
              >
                <t.icon className="w-4 h-4" />
                {t.label}
              </button>
            ))}
          </div>
          <Link
            href="/explore"
            className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-white transition-colors group"
          >
            مشاهده همه
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-[#111111] border border-white/5 rounded-2xl overflow-hidden animate-pulse"
              >
                <div className="h-40 bg-white/[0.03]" />
                <div className="p-5">
                  <div className="h-3 bg-white/5 rounded w-1/3 mb-3" />
                  <div className="h-5 bg-white/5 rounded w-2/3 mb-2" />
                  <div className="h-3 bg-white/5 rounded w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : prompts.length === 0 ? (
          <div className="bg-[#111111] border border-white/5 rounded-2xl p-12 text-center">
            <Sparkles className="w-10 h-10 mx-auto mb-4 text-gray-600" />
            <p className="text-gray-400 text-lg mb-1">
              هنوز پرامپتی ایجاد نشده
            </p>
            <p className="text-gray-600 text-sm mb-5">
              اولین پرامپت را شما ایجاد کنید
            </p>
            <Link href="/create/prompt">
              <Button
                size="sm"
                className="bg-[#6366f1] hover:bg-[#5558e6] text-white text-sm rounded-xl px-4"
              >
                <Plus className="w-4 h-4 ml-1.5" />
                ایجاد پرامپت
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {prompts.slice(0, 6).map((prompt, index) => (
              <motion.div
                key={prompt._id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: index * 0.04 }}
              >
                <PromptCard
                  id={prompt._id}
                  title={prompt.title}
                  description={prompt.description}
                  images={prompt.images}
                  category={prompt.category}
                  creator={prompt.creatorId}
                  rating={prompt.rating}
                  likes={prompt.likes.length}
                  forks={prompt.forkCount}
                  index={index}
                />
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}

/* Heart icon (inline) */
function Heart({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
    >
      <path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0112 5.052 5.5 5.5 0 0116.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001z" />
    </svg>
  );
}
