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

  // Refresh data when page becomes visible (e.g., after navigating back)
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
  const scrollRef = useRef<HTMLDivElement>(null);

  return (
    <div className="relative">
      {/* ── Hero ── */}
      <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden -mx-4 sm:mx-0 px-4 sm:px-0">
        {/* Animated gradient orbs */}
        <div className="absolute inset-0 overflow-hidden">
          <motion.div
            animate={{
              x: [0, 30, -20, 0],
              y: [0, -40, 20, 0],
            }}
            transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
            className="absolute top-1/4 right-1/4 w-[500px] h-[500px] bg-[#6366f1]/8 rounded-full blur-[120px]"
          />
          <motion.div
            animate={{
              x: [0, -30, 20, 0],
              y: [0, 30, -40, 0],
            }}
            transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
            className="absolute bottom-1/4 left-1/4 w-[400px] h-[400px] bg-[#a855f7]/6 rounded-full blur-[100px]"
          />
          <motion.div
            animate={{
              x: [0, 20, -30, 0],
              y: [0, -20, 30, 0],
            }}
            transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-[#ec4899]/4 rounded-full blur-[80px]"
          />
        </div>

        {/* Grid pattern overlay */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }}
        />

        <div className="relative z-10 text-center max-w-4xl mx-auto">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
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

          {/* Title */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="text-4xl sm:text-6xl md:text-7xl font-black text-white mb-6 leading-[1.1]"
          >
            پرامپت‌هایتان را
            <br />
            <span className="relative inline-block">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#6366f1] via-[#a855f7] to-[#ec4899]">
                به سطح بعدی
              </span>
              <motion.span
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.8, delay: 0.8 }}
                className="absolute -bottom-1 left-0 right-0 h-[3px] bg-gradient-to-r from-[#6366f1] via-[#a855f7] to-[#ec4899] origin-left rounded-full"
              />
            </span>
            <br />
            ببرید
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="text-base sm:text-lg text-gray-400 max-w-xl mx-auto mb-10 leading-relaxed"
          >
            جامعه متن‌باز هوش مصنوعی؛ ایجاد کنید، فورک کنید، بهبود دهید و
            با هزاران خالق به اشتراک بگذارید
          </motion.p>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-3"
          >
            <Link href="/explore">
              <Button
                size="lg"
                className="bg-gradient-to-l from-[#6366f1] to-[#8b5cf6] hover:from-[#5558e6] hover:to-[#7c3aed] text-white px-8 h-12 text-sm font-medium rounded-xl shadow-lg shadow-[#6366f1]/20"
              >
                شروع کاوش
                <ArrowLeft className="w-4 h-4 mr-2" />
              </Button>
            </Link>
            <Link href="/register">
              <Button
                size="lg"
                variant="outline"
                className="border-white/10 text-white hover:bg-white/5 px-8 h-12 text-sm font-medium rounded-xl"
              >
                ساخت حساب رایگان
              </Button>
            </Link>
          </motion.div>

          {/* Floating preview cards */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="mt-16 relative max-w-3xl mx-auto"
          >
            <div className="absolute -inset-4 bg-gradient-to-t from-[#0a0a0a] via-transparent to-transparent z-10" />
            <div className="relative grid grid-cols-3 gap-3">
              {[
                { w: 'col-span-2', h: 'h-28 sm:h-36' },
                { w: 'col-span-1', h: 'h-28 sm:h-36' },
                { w: 'col-span-1', h: 'h-20 sm:h-24' },
                { w: 'col-span-2', h: 'h-20 sm:h-24' },
              ].map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8 + i * 0.1 }}
                  className={`${item.w} ${item.h} bg-[#111111]/80 backdrop-blur border border-white/5 rounded-xl overflow-hidden`}
                >
                  <div className="w-full h-full bg-gradient-to-br from-white/[0.02] to-transparent p-3">
                    <div className="h-2 bg-white/5 rounded w-1/3 mb-2" />
                    <div className="h-3 bg-white/5 rounded w-2/3 mb-1.5" />
                    <div className="h-2 bg-white/5 rounded w-1/2" />
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Stats strip ── */}
      <section className="py-10 border-y border-white/5">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-8">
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
                className="inline-flex items-center justify-center w-8 h-8 rounded-lg mb-2"
                style={{ backgroundColor: `${stat.color}15` }}
              >
                <stat.icon className="w-4 h-4" style={{ color: stat.color }} />
              </div>
              <p className="text-2xl sm:text-3xl font-black text-white">
                {stat.value.toLocaleString('fa-IR')}
              </p>
              <p className="text-xs text-gray-500 mt-0.5">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── Categories ── */}
      <section className="py-14">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-white mb-1">
              دسته‌بندی‌ها
            </h2>
            <p className="text-xs text-gray-500">
              در هر حوزه‌ای پرامپت پیدا کنید
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
          {categories.map((cat, index) => {
            const Icon = cat.icon;
            return (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.05 }}
              >
                <Link href={`/explore?category=${cat.id}`}>
                  <div className="group relative bg-[#111111] border border-white/5 rounded-xl p-4 text-center hover:border-white/10 transition-all cursor-pointer overflow-hidden">
                    <div
                      className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
                      style={{
                        background: `radial-gradient(circle at center, ${cat.color}08, transparent 70%)`,
                      }}
                    />
                    <div className="relative">
                      <Icon
                        className="w-6 h-6 mx-auto mb-2 transition-colors"
                        style={{ color: `${cat.color}80` }}
                      />
                      <p className="text-xs font-medium text-white mb-0.5">
                        {cat.label}
                      </p>
                      <p className="text-[10px] text-gray-600">
                        {cat.count.toLocaleString('fa-IR')}
                      </p>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* ── Features ── */}
      <section className="py-14">
        <div className="text-center mb-10">
          <h2 className="text-lg sm:text-xl font-bold text-white mb-1">
            چرا ProPrompt؟
          </h2>
          <p className="text-xs text-gray-500">
            ابزارهایی که برای حرفه‌ای شدن نیاز دارید
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.06 }}
              >
                <div className="group bg-[#111111] border border-white/5 rounded-xl p-5 hover:border-white/10 transition-all h-full">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center mb-3"
                    style={{ backgroundColor: `${feature.color}12` }}
                  >
                    <Icon className="w-5 h-5" style={{ color: feature.color }} />
                  </div>
                  <h3 className="text-sm font-bold text-white mb-1.5 group-hover:text-[#6366f1] transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* ── Trending ── */}
      <section className="py-14">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-orange-500/10 flex items-center justify-center">
              <Flame className="w-4 h-4 text-orange-400" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">پرطرفدار</h2>
              <p className="text-[10px] text-gray-500">محبوب‌ترین این هفته</p>
            </div>
          </div>
          <Link
            href="/explore?sort=trending"
            className="flex items-center gap-1 text-xs text-gray-500 hover:text-white transition-colors"
          >
            مشاهده همه
            <ChevronLeft className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="bg-[#111111] border border-white/5 rounded-xl overflow-hidden animate-pulse"
              >
                <div className="h-32 bg-white/[0.03]" />
                <div className="p-3.5">
                  <div className="h-3 bg-white/5 rounded w-1/3 mb-2" />
                  <div className="h-4 bg-white/5 rounded w-2/3 mb-1.5" />
                  <div className="h-2.5 bg-white/5 rounded w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : trendingPrompts.length === 0 ? (
          <div className="bg-[#111111] border border-white/5 rounded-xl p-12 text-center">
            <Flame className="w-10 h-10 mx-auto mb-3 text-gray-600" />
            <p className="text-gray-400 text-sm">هنوز پرامپتی وجود ندارد</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5">
            {trendingPrompts.slice(0, 6).map((prompt, index) => (
              <motion.div
                key={prompt._id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.05 }}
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

      {/* ── Newest ── */}
      <section className="py-14">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
              <Clock className="w-4 h-4 text-blue-400" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">جدیدترین</h2>
              <p className="text-[10px] text-gray-500">تازه‌های جامعه</p>
            </div>
          </div>
          <Link
            href="/explore?sort=newest"
            className="flex items-center gap-1 text-xs text-gray-500 hover:text-white transition-colors"
          >
            مشاهده همه
            <ChevronLeft className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="bg-[#111111] border border-white/5 rounded-xl overflow-hidden animate-pulse"
              >
                <div className="h-32 bg-white/[0.03]" />
                <div className="p-3.5">
                  <div className="h-3 bg-white/5 rounded w-1/3 mb-2" />
                  <div className="h-4 bg-white/5 rounded w-2/3 mb-1.5" />
                  <div className="h-2.5 bg-white/5 rounded w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : newestPrompts.length === 0 ? (
          <div className="bg-[#111111] border border-white/5 rounded-xl p-12 text-center">
            <Clock className="w-10 h-10 mx-auto mb-3 text-gray-600" />
            <p className="text-gray-400 text-sm">هنوز پرامپتی ایجاد نشده</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5">
            {newestPrompts.slice(0, 6).map((prompt, index) => (
              <motion.div
                key={prompt._id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.05 }}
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

      {/* ── CTA ── */}
      <section className="py-16">
        <div className="relative bg-[#111111] border border-white/5 rounded-2xl overflow-hidden">
          <div className="absolute inset-0">
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#6366f1]/5 rounded-full blur-[80px]" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-[#a855f7]/5 rounded-full blur-[60px]" />
          </div>
          <div className="relative px-6 py-14 sm:py-16 text-center">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#6366f1] to-[#a855f7] flex items-center justify-center mx-auto mb-5">
              <Rocket className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white mb-2">
              آماده‌اید شروع کنید؟
            </h2>
            <p className="text-sm text-gray-500 mb-8 max-w-md mx-auto">
              همین الان به جامعه بپیوندید و پرامپت‌های خود را به اشتراک بگذارید
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link href="/register">
                <Button className="bg-gradient-to-l from-[#6366f1] to-[#8b5cf6] hover:from-[#5558e6] hover:to-[#7c3aed] text-white px-8 h-11 text-sm rounded-xl shadow-lg shadow-[#6366f1]/20">
                  شروع رایگان
                  <ArrowLeft className="w-4 h-4 mr-2" />
                </Button>
              </Link>
              <Link href="/explore">
                <Button
                  variant="ghost"
                  className="text-gray-500 hover:text-white text-sm"
                >
                  کاوش بدون ثبت‌نام
                </Button>
              </Link>
            </div>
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

  const scrollLeft = () => {
    scrollRef.current?.scrollBy({ left: 300, behavior: 'smooth' });
  };
  const scrollRight = () => {
    scrollRef.current?.scrollBy({ left: -300, behavior: 'smooth' });
  };

  return (
    <div className="space-y-6 px-1 sm:px-0">
      {/* ── Welcome ── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative bg-[#111111] border border-white/5 rounded-xl p-4 sm:p-5 overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-40 h-40 bg-[#6366f1]/5 rounded-full blur-[60px]" />
        <div className="relative flex items-center gap-3">
          <Avatar className="w-12 h-12 border-2 border-white/10">
            <AvatarImage src={user.avatar} />
            <AvatarFallback
              className="text-white text-sm font-bold"
              style={{ backgroundColor: `${rankColors[user.rank]}30` }}
            >
              {user.username[0].toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <h1 className="text-base sm:text-lg font-bold text-white truncate">
              سلام {user.username}
            </h1>
            <div className="flex items-center gap-2 mt-0.5">
              <span
                className="text-[10px] font-medium px-1.5 py-0.5 rounded"
                style={{
                  color: rankColors[user.rank],
                  backgroundColor: `${rankColors[user.rank]}15`,
                }}
              >
                {rankLabels[user.rank]}
              </span>
              <span className="text-[10px] text-gray-500">
                امتیاز {user.reputation.toLocaleString('fa-IR')}
              </span>
            </div>
          </div>
          <Link href="/create/prompt" className="flex-shrink-0">
            <Button
              size="sm"
              className="bg-[#6366f1] hover:bg-[#5558e6] text-white text-xs rounded-lg"
            >
              <Plus className="w-3.5 h-3.5 ml-1" />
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
        className="flex gap-2 overflow-x-auto pb-1 scrollbar-none"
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
            icon: Eye,
            color: '#eab308',
          },
        ].map((action) => (
          <Link key={action.href} href={action.href}>
            <div className="flex-shrink-0 flex items-center gap-2 bg-[#111111] border border-white/5 rounded-lg px-3 py-2 hover:border-white/10 transition-all cursor-pointer group">
              <div
                className="w-7 h-7 rounded-md flex items-center justify-center"
                style={{ backgroundColor: `${action.color}12` }}
              >
                <action.icon
                  className="w-3.5 h-3.5"
                  style={{ color: action.color }}
                />
              </div>
              <span className="text-xs text-gray-400 group-hover:text-white transition-colors whitespace-nowrap">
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
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-1 bg-[#111111] border border-white/5 rounded-lg p-0.5">
            {[
              { id: 'trending' as const, label: 'پرطرفدار', icon: TrendingUp },
              { id: 'newest' as const, label: 'جدیدترین', icon: Clock },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                  tab === t.id
                    ? 'bg-[#6366f1] text-white'
                    : 'text-gray-500 hover:text-white'
                }`}
              >
                <t.icon className="w-3 h-3" />
                {t.label}
              </button>
            ))}
          </div>
          <Link
            href="/explore"
            className="flex items-center gap-1 text-xs text-gray-500 hover:text-white transition-colors"
          >
            مشاهده همه
            <ChevronLeft className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="bg-[#111111] border border-white/5 rounded-xl overflow-hidden animate-pulse"
              >
                <div className="h-32 bg-white/[0.03]" />
                <div className="p-3.5">
                  <div className="h-3 bg-white/5 rounded w-1/3 mb-2" />
                  <div className="h-4 bg-white/5 rounded w-2/3 mb-1.5" />
                  <div className="h-2.5 bg-white/5 rounded w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : prompts.length === 0 ? (
          <div className="bg-[#111111] border border-white/5 rounded-xl p-10 text-center">
            <Sparkles className="w-8 h-8 mx-auto mb-3 text-gray-600" />
            <p className="text-gray-400 text-sm mb-1">
              هنوز پرامپتی ایجاد نشده
            </p>
            <p className="text-gray-600 text-xs mb-4">
              اولین پرامپت را شما ایجاد کنید
            </p>
            <Link href="/create/prompt">
              <Button
                size="sm"
                className="bg-[#6366f1] hover:bg-[#5558e6] text-white text-xs"
              >
                <Plus className="w-3.5 h-3.5 ml-1" />
                ایجاد پرامپت
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5">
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
