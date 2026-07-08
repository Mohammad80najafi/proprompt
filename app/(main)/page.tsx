'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  GitFork,
  Star,
  Users,
  ArrowLeft,
  ArrowUpRight,
  Zap,
  Shield,
  Code,
  Plus,
  TrendingUp,
  Clock,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Rocket,
  Brain,
  Wand2,
  Layers,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { useAuth } from '@/contexts/AuthContext';
import PromptCard from '@/components/prompts/PromptCard';

const features = [
  {
    icon: Code,
    title: 'ایجاد پرامپت',
    description: 'پرامپت‌های خود را ایجاد و با جامعه به اشتراک بگذارید',
    color: 'text-blue-400',
    bg: 'bg-blue-400/10',
  },
  {
    icon: GitFork,
    title: 'فورک و بهبود',
    description: 'پرامپت‌های دیگران را فورک کنید و بهترشان کنید',
    color: 'text-purple-400',
    bg: 'bg-purple-400/10',
  },
  {
    icon: Star,
    title: 'امتیازدهی',
    description: 'پرامپت‌ها را امتیازدهی کنید و بهترین‌ها را کشف کنید',
    color: 'text-yellow-400',
    bg: 'bg-yellow-400/10',
  },
  {
    icon: Users,
    title: 'دنبال کردن',
    description: 'خالقان محبوب خود را دنبال کنید',
    color: 'text-green-400',
    bg: 'bg-green-400/10',
  },
  {
    icon: Brain,
    title: 'تحلیل هوش مصنوعی',
    description: 'پرامپت‌های خود را با AI تحلیل و بهبود دهید',
    color: 'text-pink-400',
    bg: 'bg-pink-400/10',
  },
  {
    icon: Layers,
    title: 'نسخه‌سازی',
    description: 'تاریخچه کامل تغییرات هر پرامپت را مشاهده کنید',
    color: 'text-orange-400',
    bg: 'bg-orange-400/10',
  },
];

const categoryMetadata = [
  { id: 'programming', label: 'برنامه‌نویسی', icon: Code },
  { id: 'marketing', label: 'بازاریابی', icon: TrendingUp },
  { id: 'writing', label: 'نوشتن', icon: Wand2 },
  { id: 'design', label: 'طراحی', icon: Sparkles },
  { id: 'business', label: 'کسب‌وکار', icon: Rocket },
  { id: 'ai_agents', label: 'عامل‌های AI', icon: Brain },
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
  count: number;
}

export default function HomePage() {
  const { user, loading: authLoading } = useAuth();
  const [trendingPrompts, setTrendingPrompts] = useState<Prompt[]>([]);
  const [newestPrompts, setNewestPrompts] = useState<Prompt[]>([]);
  const [platformStats, setPlatformStats] = useState<PlatformStats | null>(null);
  const [categoryCounts, setCategoryCounts] = useState<CategoryCount[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [trendingRes, newestRes, statsRes] = await Promise.all([
          fetch('/api/prompts?sort=trending&limit=8'),
          fetch('/api/prompts?sort=newest&limit=8'),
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
    };

    fetchData();
  }, []);

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-[#6366f1] border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-400">در حال بارگذاری...</p>
        </div>
      </div>
    );
  }

  if (user) {
    return <Dashboard user={user} trendingPrompts={trendingPrompts} newestPrompts={newestPrompts} loading={loading} />;
  }

  return <LandingPage features={features} categories={categoryCounts} platformStats={platformStats} trendingPrompts={trendingPrompts} loading={loading} />;
}

interface LandingPageProps {
  features: typeof features;
  categories: CategoryCount[];
  platformStats: PlatformStats | null;
  trendingPrompts: Prompt[];
  loading: boolean;
}

function LandingPage({ features, categories, platformStats, trendingPrompts, loading }: LandingPageProps) {
  return (
    <div className="space-y-20">
      {/* Hero Section - Full Width */}
      <motion.section
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        className="relative -mx-6 -mt-6 px-6 pt-20 pb-24 overflow-hidden"
      >
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#6366f1]/5 via-transparent to-transparent" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-[#6366f1]/10 rounded-full blur-[120px]" />
        
        <div className="relative text-center">
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, type: 'spring' }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#6366f1]/10 border border-[#6366f1]/20 mb-8"
          >
            <Sparkles className="w-4 h-4 text-[#6366f1]" />
            <span className="text-sm text-[#6366f1]">نسخه ۱.۰ منتشر شد</span>
          </motion.div>

          <motion.h1
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight"
          >
            هوش مصنوعی خود را
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-l from-[#6366f1] to-[#a855f7]">
              به اشتراک بگذارید
            </span>
          </motion.h1>

          <motion.p
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto mb-10"
          >
            پلتفرم متن‌باز برای ایجاد، بهبود و اشتراک‌گذاری پرامپت‌ها و مهارت‌های هوش مصنوعی
          </motion.p>

          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link href="/explore">
              <Button size="lg" className="bg-[#6366f1] hover:bg-[#5558e6] text-white px-8 h-12 text-base">
                شروع کاوش
                <ArrowLeft className="w-5 h-5 mr-2" />
              </Button>
            </Link>
            <Link href="/register">
              <Button size="lg" variant="outline" className="border-[#333333] text-white hover:bg-[#1a1a1a] px-8 h-12 text-base">
                ساخت حساب رایگان
              </Button>
            </Link>
          </motion.div>

          {/* Floating cards preview */}
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="mt-16 relative max-w-4xl mx-auto"
          >
            <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-transparent z-10" />
            <div className="grid grid-cols-3 gap-4 opacity-60">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-[#111111] border border-[#1a1a1a] rounded-xl p-4">
                  <div className="h-3 bg-[#1a1a1a] rounded w-1/3 mb-3" />
                  <div className="h-4 bg-[#1a1a1a] rounded w-2/3 mb-2" />
                  <div className="h-3 bg-[#1a1a1a] rounded w-full" />
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </motion.section>

      {/* Stats Bar */}
      <motion.section
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.6 }}
      >
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { value: platformStats?.totalPrompts || 0, label: 'پرامپت', icon: Sparkles },
            { value: platformStats?.totalSkills || 0, label: 'مهارت', icon: Zap },
            { value: platformStats?.totalUsers || 0, label: 'کاربر فعال', icon: Users },
            { value: platformStats?.totalLikes || 0, label: 'لایک', icon: Star },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.7 + i * 0.1 }}
              className="text-center"
            >
              <p className="text-3xl md:text-4xl font-bold text-white mb-1">{stat.value.toLocaleString('fa-IR')}</p>
              <p className="text-sm text-gray-400">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* Features Grid */}
      <motion.section
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        <div className="text-center mb-12">
          <Badge variant="outline" className="border-[#6366f1]/30 text-[#6366f1] mb-4">
            امکانات
          </Badge>
          <h2 className="text-3xl font-bold text-white mb-4">
            همه چیز برای هوش مصنوعی شما
          </h2>
          <p className="text-gray-400 max-w-xl mx-auto">
            ابزارهای قدرتمند برای ایجاد، مدیریت و اشتراک‌گذاری پرامپت‌ها
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                initial={{ y: 30, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card className="bg-[#111111] border-[#1a1a1a] h-full hover:border-[#333333] transition-all group">
                  <CardContent className="p-6">
                    <div className={`w-12 h-12 rounded-xl ${feature.bg} flex items-center justify-center mb-4`}>
                      <Icon className={`w-6 h-6 ${feature.color}`} />
                    </div>
                    <h3 className="text-lg font-bold text-white mb-2 group-hover:text-[#6366f1] transition-colors">
                      {feature.title}
                    </h3>
                    <p className="text-sm text-gray-400 leading-relaxed">{feature.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </motion.section>

      {/* Categories */}
      <motion.section
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        <div className="text-center mb-12">
          <Badge variant="outline" className="border-purple-500/30 text-purple-400 mb-4">
            دسته‌بندی‌ها
          </Badge>
          <h2 className="text-3xl font-bold text-white mb-4">
            در هر حوزه‌ای پیدا کنید
          </h2>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((cat, index) => {
            const Icon = cat.icon;
            return (
              <motion.div
                key={cat.id}
                initial={{ scale: 0.9, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
              >
                <Link href={`/explore?category=${cat.id}`}>
                  <Card className="bg-[#111111] border-[#1a1a1a] hover:border-[#6366f1]/50 transition-all cursor-pointer group text-center">
                    <CardContent className="p-5">
                      <Icon className="w-8 h-8 mx-auto mb-3 text-gray-400 group-hover:text-[#6366f1] transition-colors" />
                      <p className="text-sm font-medium text-white mb-1">{cat.label}</p>
                      <p className="text-xs text-gray-500">{cat.count} پرامپت</p>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </motion.section>

      {/* Trending Prompts */}
      <motion.section
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        <div className="flex items-center justify-between mb-8">
          <div>
            <Badge variant="outline" className="border-orange-500/30 text-orange-400 mb-3">
              <TrendingUp className="w-3 h-3 ml-1" />
              پرطرفدار
            </Badge>
            <h2 className="text-2xl font-bold text-white">محبوب‌ترین پرامپت‌ها</h2>
          </div>
          <Link href="/explore?sort=trending">
            <Button variant="ghost" className="text-gray-400 hover:text-white">
              مشاهده همه
              <ArrowLeft className="w-4 h-4 mr-1" />
            </Button>
          </Link>
        </div>

        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-[#111111] border border-[#1a1a1a] rounded-xl p-5 animate-pulse">
                <div className="h-3 bg-[#1a1a1a] rounded w-1/4 mb-4" />
                <div className="h-5 bg-[#1a1a1a] rounded w-3/4 mb-3" />
                <div className="h-3 bg-[#1a1a1a] rounded w-full mb-4" />
                <div className="h-3 bg-[#1a1a1a] rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : trendingPrompts.length === 0 ? (
          <Card className="bg-[#111111] border-[#1a1a1a]">
            <CardContent className="p-12 text-center">
              <TrendingUp className="w-12 h-12 mx-auto mb-4 text-gray-600" />
              <p className="text-gray-400">هنوز پرامپتی وجود ندارد</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
            {trendingPrompts.slice(0, 4).map((prompt, index) => (
              <PromptCard
                key={prompt._id}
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
            ))}
          </div>
        )}
      </motion.section>

      {/* CTA Section */}
      <motion.section
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="relative"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-[#6366f1]/10 via-[#a855f7]/10 to-[#6366f1]/10 rounded-3xl" />
        <div className="relative bg-[#111111]/80 backdrop-blur border border-[#1a1a1a] rounded-3xl p-12 text-center">
          <Rocket className="w-12 h-12 mx-auto mb-6 text-[#6366f1]" />
          <h2 className="text-3xl font-bold text-white mb-4">
            آماده‌اید شروع کنید؟
          </h2>
          <p className="text-gray-400 mb-8 max-w-lg mx-auto">
            همین الان به هزاران کاربر در سراسر جهان بپیوندید و پرامپت‌های خود را به اشتراک بگذارید
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/register">
              <Button size="lg" className="bg-[#6366f1] hover:bg-[#5558e6] text-white px-8">
                شروع رایگان
                <ArrowLeft className="w-5 h-5 mr-2" />
              </Button>
            </Link>
            <Link href="/explore">
              <Button size="lg" variant="ghost" className="text-gray-400 hover:text-white">
                کاوش بدون ثبت‌نام
              </Button>
            </Link>
          </div>
        </div>
      </motion.section>
    </div>
  );
}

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

function Dashboard({ user, trendingPrompts, newestPrompts, loading }: DashboardProps) {
  const rankLabels: Record<string, string> = {
    beginner: 'مبتدی',
    explorer: 'کاوشگر',
    builder: 'سازنده',
    engineer: 'مهندس',
    architect: 'معمار',
    ai_master: 'استاد هوش مصنوعی',
  };

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#6366f1] to-[#8b5cf6] p-8"
      >
        <div className="absolute top-0 left-0 w-full h-full">
          <div className="absolute top-4 right-4 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
          <div className="absolute bottom-4 left-4 w-48 h-48 bg-white/5 rounded-full blur-3xl" />
        </div>
        <div className="relative flex items-center justify-between">
          <div>
            <motion.h1
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="text-2xl md:text-3xl font-bold text-white mb-2"
            >
              سلام {user.username} 👋
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="text-white/80"
            >
              رتبه شما: <span className="font-semibold">{rankLabels[user.rank]}</span> • امتیاز: <span className="font-semibold">{user.reputation}</span>
            </motion.p>
          </div>
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
          >
            <Link href="/create/prompt">
              <Button className="bg-white text-[#6366f1] hover:bg-white/90">
                <Plus className="w-4 h-4 ml-2" />
                پرامپت جدید
              </Button>
            </Link>
          </motion.div>
        </div>
      </motion.div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-2 md:grid-cols-4 gap-4"
      >
        {[
          { href: '/create/prompt', label: 'ایجاد پرامپت', icon: Plus, color: 'bg-blue-500/10 text-blue-400' },
          { href: '/create/skill', label: 'ایجاد مهارت', icon: Zap, color: 'bg-purple-500/10 text-purple-400' },
          { href: '/explore', label: 'کاوش', icon: Sparkles, color: 'bg-green-500/10 text-green-400' },
          { href: '/messages', label: 'پیام‌ها', icon: Users, color: 'bg-orange-500/10 text-orange-400' },
        ].map((action, i) => (
          <Link key={action.href} href={action.href}>
            <Card className="bg-[#111111] border-[#1a1a1a] hover:border-[#333333] transition-all cursor-pointer group">
              <CardContent className="p-4 flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg ${action.color} flex items-center justify-center`}>
                  <action.icon className="w-5 h-5" />
                </div>
                <span className="text-sm font-medium text-white group-hover:text-[#6366f1] transition-colors">
                  {action.label}
                </span>
              </CardContent>
            </Card>
          </Link>
        ))}
      </motion.div>

      {/* Main Content */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Tabs defaultValue="newest">
          <div className="flex items-center justify-between mb-6">
            <TabsList className="bg-[#111111] border border-[#1a1a1a]">
              <TabsTrigger value="newest" className="data-[state=active]:bg-[#6366f1]">
                <Clock className="w-4 h-4 ml-2" />
                جدیدترین
              </TabsTrigger>
              <TabsTrigger value="trending" className="data-[state=active]:bg-[#6366f1]">
                <TrendingUp className="w-4 h-4 ml-2" />
                پرطرفدار
              </TabsTrigger>
            </TabsList>
            <Link href="/explore">
              <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white">
                مشاهده همه
                <ArrowLeft className="w-4 h-4 mr-1" />
              </Button>
            </Link>
          </div>

          <TabsContent value="newest">
            {loading ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="bg-[#111111] border border-[#1a1a1a] rounded-xl p-5 animate-pulse">
                    <div className="h-3 bg-[#1a1a1a] rounded w-1/4 mb-4" />
                    <div className="h-5 bg-[#1a1a1a] rounded w-3/4 mb-3" />
                    <div className="h-3 bg-[#1a1a1a] rounded w-full mb-4" />
                    <div className="h-3 bg-[#1a1a1a] rounded w-1/2" />
                  </div>
                ))}
              </div>
            ) : newestPrompts.length === 0 ? (
              <Card className="bg-[#111111] border-[#1a1a1a]">
                <CardContent className="p-12 text-center">
                  <Sparkles className="w-12 h-12 mx-auto mb-4 text-gray-600" />
                  <p className="text-gray-400 text-lg mb-2">هنوز پرامپتی ایجاد نشده</p>
                  <p className="text-gray-500 text-sm mb-4">اولین پرامپت را شما ایجاد کنید!</p>
                  <Link href="/create/prompt">
                    <Button className="bg-[#6366f1] hover:bg-[#5558e6] text-white">
                      <Plus className="w-4 h-4 ml-2" />
                      ایجاد پرامپت
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                {newestPrompts.map((prompt, index) => (
                  <PromptCard
                    key={prompt._id}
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
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="trending">
            {loading ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="bg-[#111111] border border-[#1a1a1a] rounded-xl p-5 animate-pulse">
                    <div className="h-3 bg-[#1a1a1a] rounded w-1/4 mb-4" />
                    <div className="h-5 bg-[#1a1a1a] rounded w-3/4 mb-3" />
                    <div className="h-3 bg-[#1a1a1a] rounded w-full mb-4" />
                    <div className="h-3 bg-[#1a1a1a] rounded w-1/2" />
                  </div>
                ))}
              </div>
            ) : trendingPrompts.length === 0 ? (
              <Card className="bg-[#111111] border-[#1a1a1a]">
                <CardContent className="p-12 text-center">
                  <TrendingUp className="w-12 h-12 mx-auto mb-4 text-gray-600" />
                  <p className="text-gray-400 text-lg">هنوز پرامپت پرطرفداری وجود ندارد</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                {trendingPrompts.slice(0, 6).map((prompt, index) => (
                  <PromptCard
                    key={prompt._id}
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
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </motion.div>
    </div>
  );
}
