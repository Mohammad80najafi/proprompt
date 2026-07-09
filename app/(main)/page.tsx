"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  Compass,
  Plus,
  TrendingUp,
  Sparkles,
  ChevronLeft,
  ArrowUpRight,
  Code,
  GitFork,
  Star,
  Users,
  Zap,
  Globe,
  Layers,
  Shield,
  Terminal,
  Blocks,
  Rocket,
  ArrowDown,
  Heart,
  MessageSquare,
  Search,
  Cpu,
  BookOpen,
  Wand2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import PromptCard from "@/components/prompts/PromptCard";
import { useAuth } from "@/contexts/AuthContext";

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

/* ─── Data ─── */

const stats = [
  { value: "۱۰K+", label: "پرامپت", icon: Blocks },
  { value: "۵K+", label: "کاربر فعال", icon: Users },
  { value: "۵۰K+", label: "فورک", icon: GitFork },
  { value: "۴.۸", label: "امتیاز میانگین", icon: Star },
];

const steps = [
  {
    number: "۰۱",
    title: "پرامپت بسازید",
    description: "پرامپت خود را بنویسید، متغیرها و پارامترها را تعریف کنید",
    icon: Terminal,
  },
  {
    number: "۰۲",
    title: "به اشتراک بگذارید",
    description: "پرامپت شما فوراً برای هزاران کاربر قابل مشاهده می‌شود",
    icon: Globe,
  },
  {
    number: "۰۳",
    title: "رشد کنید",
    description: "امتیاز بگیرید، فورک دریافت کنید و پرامپت خود را بهبود دهید",
    icon: Rocket,
  },
];

export default function HomePage() {
  const { user, loading: authLoading } = useAuth();
  const [trending, setTrending] = useState<Prompt[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTrending = useCallback(async () => {
    try {
      const res = await fetch("/api/prompts?sort=trending&limit=6");
      const data = await res.json();
      setTrending(data.prompts || []);
    } catch (err) {
      console.error("Failed to fetch trending prompts:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTrending();
  }, [fetchTrending]);

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-2 border-[#6366f1] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return user ? (
    <UserHome user={user} trending={trending} loading={loading} />
  ) : (
    <LandingHome trending={trending} loading={loading} />
  );
}

/* ═══════════════════════════════════════════════════════════════
   LANDING PAGE
   ═══════════════════════════════════════════════════════════════ */

function LandingHome({
  trending,
  loading,
}: {
  trending: Prompt[];
  loading: boolean;
}) {
  const { scrollYProgress } = useScroll();
  const heroOpacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 0.2], [1, 0.97]);

  return (
    <div className="-mx-4 sm:-mx-6 -mt-4 sm:-mt-6 overflow-hidden">
      {/* ═══ HERO ═══ */}
      <motion.section
        style={{ opacity: heroOpacity, scale: heroScale }}
        className="relative min-h-screen flex items-center justify-center px-4 sm:px-8 lg:px-16">
        {/* Background */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-[#6366f1]/[0.06] via-[#0a0a0a] to-[#0a0a0a]" />

          {/* Animated gradient orbs */}
          <motion.div
            animate={{ x: [0, 40, -30, 0], y: [0, -50, 30, 0] }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="absolute top-[8%] left-[15%] w-[600px] h-[600px] bg-[#6366f1]/[0.07] rounded-full blur-[140px]"
          />
          <motion.div
            animate={{ x: [0, -35, 45, 0], y: [0, 40, -35, 0] }}
            transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
            className="absolute top-[25%] right-[5%] w-[500px] h-[500px] bg-[#8b5cf6]/[0.05] rounded-full blur-[120px]"
          />
          <motion.div
            animate={{ x: [0, 25, -40, 0], y: [0, -30, 50, 0] }}
            transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
            className="absolute bottom-[5%] left-[25%] w-[400px] h-[400px] bg-[#d946ef]/[0.04] rounded-full blur-[110px]"
          />

          {/* Grid overlay */}
          <div
            className="absolute inset-0 opacity-[0.02]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)",
              backgroundSize: "64px 64px",
            }}
          />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,#0a0a0a_75%)]" />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto text-center pt-16">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2.5 px-5 py-2 rounded-full bg-white/[0.04] border border-white/[0.08] backdrop-blur-md mb-8">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
            </span>
            <span className="text-sm text-gray-300 font-medium">
              جامعه متن‌باز پرامپت‌ها
            </span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="text-5xl sm:text-7xl lg:text-[5.5rem] font-black text-white mb-7 leading-[1.08] tracking-tight">
            پرامپت‌هایتان را
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-l from-[#6366f1] via-[#8b5cf6] to-[#d946ef]">
              به اشتراک بگذارید
            </span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg sm:text-xl text-gray-400/90 mb-12 max-w-2xl mx-auto leading-relaxed">
            جامعه‌ای برای ایجاد، فورک و بهبود پرامپت‌های هوش مصنوعی.
            <br className="hidden sm:block" />
            بهترین پرامپت‌ها را کشف کنید یا خودتان بسازید.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-20">
            <Link href="/register">
              <Button className="group relative bg-[#6366f1] hover:bg-[#5558e6] text-white text-base rounded-2xl px-8 h-13 shadow-xl shadow-[#6366f1]/20 hover:shadow-[#6366f1]/40 transition-all duration-300">
                <span className="relative z-10 flex items-center">
                  شروع رایگان
                  <ArrowUpRight className="w-5 h-5 mr-2 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
              </Button>
            </Link>
            <Link href="/explore">
              <Button
                variant="outline"
                className="border-white/10 text-gray-300 hover:text-white hover:bg-white/[0.04] hover:border-white/20 text-base rounded-2xl px-8 h-13 backdrop-blur-sm transition-all duration-300">
                <Compass className="w-5 h-5 ml-2" />
                کاوش در پرامپت‌ها
              </Button>
            </Link>
          </motion.div>

          {/* Hero Visual — Floating UI */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.5 }}
            className="relative max-w-4xl mx-auto">
            <div className="absolute -inset-4 bg-gradient-to-r from-[#6366f1]/12 via-[#8b5cf6]/12 to-[#d946ef]/12 rounded-3xl blur-2xl opacity-50" />

            <div className="relative bg-[#111111]/70 backdrop-blur-2xl border border-white/[0.06] rounded-3xl p-5 sm:p-7 shadow-2xl shadow-black/50">
              {/* Browser chrome */}
              <div className="flex items-center gap-2.5 mb-5 pb-4 border-b border-white/[0.06]">
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-[#ff5f57]/80" />
                  <div className="w-3 h-3 rounded-full bg-[#febc2e]/80" />
                  <div className="w-3 h-3 rounded-full bg-[#28c840]/80" />
                </div>
                <div className="flex-1 flex justify-center">
                  <div className="px-5 py-1.5 rounded-lg bg-white/[0.03] border border-white/[0.06]">
                    <span className="text-xs text-gray-500 font-medium">
                      proprompt.dev
                    </span>
                  </div>
                </div>
                <div className="w-16" />
              </div>

              {/* Mock prompt cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  {
                    title: "ساخت وبسایت با Next.js",
                    cat: "برنامه‌نویسی",
                    rating: 4.8,
                    forks: 124,
                    gradient: "from-[#6366f1]/20 to-[#8b5cf6]/10",
                  },
                  {
                    title: "تولید محتوای بازاریابی",
                    cat: "بازاریابی",
                    rating: 4.6,
                    forks: 89,
                    gradient: "from-[#8b5cf6]/20 to-[#a855f7]/10",
                  },
                  {
                    title: "طراحی رابط کاربری",
                    cat: "طراحی",
                    rating: 4.9,
                    forks: 156,
                    gradient: "from-[#d946ef]/20 to-[#ec4899]/10",
                  },
                ].map((item, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.7 + i * 0.12 }}
                    className={`p-4 rounded-2xl bg-gradient-to-br ${item.gradient} border border-white/[0.06] hover:border-white/[0.12] transition-all duration-300 cursor-default`}>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[11px] px-2.5 py-1 rounded-full bg-white/[0.06] text-gray-300 font-medium">
                        {item.cat}
                      </span>
                      <div className="flex items-center gap-1 text-amber-400">
                        <Star className="w-3.5 h-3.5 fill-current" />
                        <span className="text-xs font-semibold">
                          {item.rating}
                        </span>
                      </div>
                    </div>
                    <p className="text-sm font-bold text-white mb-3">
                      {item.title}
                    </p>
                    <div className="flex items-center justify-between text-[11px] text-gray-500">
                      <span className="flex items-center gap-1">
                        <GitFork className="w-3 h-3" />
                        {item.forks} فورک
                      </span>
                      <span className="flex items-center gap-1">
                        <Star className="w-3 h-3 text-amber-400" />
                        ۴.۸
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2">
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
            className="flex flex-col items-center gap-2">
            <span className="text-[11px] text-gray-600 tracking-widest uppercase">
              اسکرول
            </span>
            <ArrowDown className="w-4 h-4 text-gray-600" />
          </motion.div>
        </motion.div>
      </motion.section>

      {/* ═══ STATS ═══ */}
      <section className="py-20 px-4 sm:px-8 lg:px-16 border-y border-white/[0.04]">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-4">
            {stats.map((stat, i) => {
              const Icon = stat.icon;
              return (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 25 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ delay: i * 0.1, duration: 0.5 }}
                  className="text-center group">
                  <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#6366f1]/10 mb-3 group-hover:bg-[#6366f1]/15 transition-colors">
                    <Icon className="w-5 h-5 text-[#6366f1]" />
                  </div>
                  <p className="text-3xl sm:text-4xl font-black text-white mb-1.5 tracking-tight">
                    {stat.value}
                  </p>
                  <p className="text-sm text-gray-500 font-medium">
                    {stat.label}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══ FEATURES — BENTO GRID ═══ */}
      <section className="py-24 sm:py-32 px-4 sm:px-8 lg:px-16">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16">
            <span className="inline-block text-xs font-semibold tracking-widest uppercase text-[#6366f1] mb-4">
              امکانات
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white mb-5 tracking-tight">
              همه چیز برای مدیریت پرامپت‌ها
            </h2>
            <p className="text-gray-400/80 max-w-lg mx-auto text-lg">
              ابزارهایی که برای ساخت، به اشتراک‌گذاری و بهبود پرامپت‌های هوش
              مصنوعی نیاز دارید
            </p>
          </motion.div>

          {/* Bento Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 auto-rows-[1fr]">
            {/* Large feature — spans 2 cols on lg */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5 }}
              className="sm:col-span-2 lg:col-span-2 group relative p-7 rounded-2xl bg-white/[0.02] border border-white/[0.06] hover:border-[#6366f1]/20 hover:bg-white/[0.04] transition-all duration-500 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-[#6366f1]/[0.04] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative z-10 flex flex-col h-full">
                <div className="w-12 h-12 rounded-xl bg-[#6366f1]/10 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300">
                  <Code className="w-6 h-6 text-[#6366f1]" />
                </div>
                <h3 className="text-xl font-bold text-white mb-3">
                  ایجاد و ویرایش پرامپت
                </h3>
                <p className="text-gray-400/80 leading-relaxed flex-1">
                  پرامپت‌های خود را با ویرایشگر حرفه‌ای بنویسید. متغیرها،
                  پارامترها و نسخه‌های مختلف را مدیریت کنید و هر تغییری را
                  ردیابی کنید.
                </p>
                {/* Mini code preview */}
                <div className="mt-5 p-4 rounded-xl bg-[#0a0a0a] border border-white/[0.04] font-mono text-xs leading-relaxed">
                  <span className="text-[#6366f1]">prompt</span>
                  <span className="text-gray-500">{" {"}</span>
                  <br />
                  <span className="text-gray-500">{"  "}</span>
                  <span className="text-[#8b5cf6]">"role"</span>
                  <span className="text-gray-500">: </span>
                  <span className="text-emerald-400">
                    &quot;assistant&quot;
                  </span>
                  <span className="text-gray-500">,</span>
                  <br />
                  <span className="text-gray-500">{"  "}</span>
                  <span className="text-[#8b5cf6]">"template"</span>
                  <span className="text-gray-500">: </span>
                  <br />
                  <span className="text-gray-500">{"}"}</span>
                </div>
              </div>
            </motion.div>

            {/* Tall feature — spans 2 rows */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ delay: 0.1, duration: 0.5 }}
              className="lg:row-span-2 group relative p-7 rounded-2xl bg-white/[0.02] border border-white/[0.06] hover:border-[#8b5cf6]/20 hover:bg-white/[0.04] transition-all duration-500 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-b from-[#8b5cf6]/[0.04] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative z-10 flex flex-col h-full">
                <div className="w-12 h-12 rounded-xl bg-[#8b5cf6]/10 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300">
                  <GitFork className="w-6 h-6 text-[#8b5cf6]" />
                </div>
                <h3 className="text-xl font-bold text-white mb-3">
                  فورک و بهبود
                </h3>
                <p className="text-gray-400/80 leading-relaxed mb-5">
                  پرامپت‌های دیگران را فورک کنید، شخصی‌سازی کنید و نسخه بهتری
                  بسازید. زنجیره‌ای از بهبودها ایجاد کنید.
                </p>
                {/* Fork chain visualization */}
                <div className="mt-auto space-y-2">
                  {[
                    "پرامپت اصلی",
                    "نسخه ۲ — بهبود یافته",
                    "نسخه ۳ — نهایی",
                  ].map((label, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div
                        className={`w-2 h-2 rounded-full ${i === 2 ? "bg-[#8b5cf6]" : "bg-white/10"}`}
                      />
                      <div
                        className={`flex-1 px-3 py-2 rounded-lg text-xs ${i === 2 ? "bg-[#8b5cf6]/10 text-[#8b5cf6] border border-[#8b5cf6]/20" : "bg-white/[0.03] text-gray-500 border border-white/[0.04]"}`}>
                        {label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Feature card */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ delay: 0.15, duration: 0.5 }}
              className="group relative p-7 rounded-2xl bg-white/[0.02] border border-white/[0.06] hover:border-[#a855f7]/20 hover:bg-white/[0.04] transition-all duration-500">
              <div className="w-12 h-12 rounded-xl bg-[#a855f7]/10 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300">
                <Star className="w-6 h-6 text-[#a855f7]" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">
                امتیازدهی و کشف
              </h3>
              <p className="text-sm text-gray-400/80 leading-relaxed">
                پرامپت‌ها را امتیازدهی کنید و بهترین‌ها را از میان هزاران پرامپت
                پیدا کنید.
              </p>
            </motion.div>

            {/* Feature card */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="group relative p-7 rounded-2xl bg-white/[0.02] border border-white/[0.06] hover:border-[#d946ef]/20 hover:bg-white/[0.04] transition-all duration-500">
              <div className="w-12 h-12 rounded-xl bg-[#d946ef]/10 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300">
                <Users className="w-6 h-6 text-[#d946ef]" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">دنبال کردن</h3>
              <p className="text-sm text-gray-400/80 leading-relaxed">
                خالقان محبوب خود را دنبال کنید و از جدیدترین پرامپت‌هایشان باخبر
                شوید.
              </p>
            </motion.div>

            {/* Feature card */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ delay: 0.25, duration: 0.5 }}
              className="group relative p-7 rounded-2xl bg-white/[0.02] border border-white/[0.06] hover:border-[#ec4899]/20 hover:bg-white/[0.04] transition-all duration-500">
              <div className="w-12 h-12 rounded-xl bg-[#ec4899]/10 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300">
                <Shield className="w-6 h-6 text-[#ec4899]" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">محیط امن</h3>
              <p className="text-sm text-gray-400/80 leading-relaxed">
                پرامپت‌های شما با رمزنگاری محافظت می‌شوند و فقط شما کنترل کامل
                دارید.
              </p>
            </motion.div>

            {/* Wide feature — spans 2 cols */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="sm:col-span-2 group relative p-7 rounded-2xl bg-white/[0.02] border border-white/[0.06] hover:border-[#f43f5e]/20 hover:bg-white/[0.04] transition-all duration-500">
              <div className="flex items-start gap-5">
                <div className="w-12 h-12 rounded-xl bg-[#f43f5e]/10 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                  <Layers className="w-6 h-6 text-[#f43f5e]" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white mb-2">
                    نسخه‌داری و تاریخچه
                  </h3>
                  <p className="text-sm text-gray-400/80 leading-relaxed">
                    تاریخچه کامل تغییرات پرامپت‌هایتان را مشاهده کنید و به هر
                    نسخه بازگردید. هر فورک یک شاخه مستقل دارد.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ═══ HOW IT WORKS ═══ */}
      <section className="py-24 sm:py-32 px-4 sm:px-8 lg:px-16 bg-white/[0.01]">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16">
            <span className="inline-block text-xs font-semibold tracking-widest uppercase text-[#8b5cf6] mb-4">
              چگونه کار می‌کند
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white mb-5 tracking-tight">
              در سه مرحله شروع کنید
            </h2>
            <p className="text-gray-400/80 max-w-lg mx-auto text-lg">
              فرآیند ساده و سریع برای شروع کار با پرامپت‌ها
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-6">
            {steps.map((step, i) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={step.number}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ delay: i * 0.15, duration: 0.5 }}
                  className="relative text-center group">
                  {/* Connector */}
                  {i < steps.length - 1 && (
                    <div className="hidden md:block absolute top-14 left-[60%] w-[calc(100%-20%)] h-px bg-gradient-to-l from-white/[0.06] to-transparent" />
                  )}

                  <div className="text-7xl font-black text-white/[0.03] mb-2 select-none">
                    {step.number}
                  </div>
                  <div className="w-14 h-14 rounded-2xl bg-[#6366f1]/10 flex items-center justify-center mx-auto mb-5 group-hover:bg-[#6366f1]/15 group-hover:scale-110 transition-all duration-300">
                    <Icon className="w-6 h-6 text-[#6366f1]" />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">
                    {step.title}
                  </h3>
                  <p className="text-sm text-gray-400/80 leading-relaxed max-w-xs mx-auto">
                    {step.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══ TRENDING PROMPTS ═══ */}
      <section className="py-24 sm:py-32 px-4 sm:px-8 lg:px-16">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-end justify-between mb-10">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}>
              <span className="inline-block text-xs font-semibold tracking-widest uppercase text-[#a855f7] mb-3">
                محبوب‌ها
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                پرطرفدارترین پرامپت‌ها
              </h2>
            </motion.div>
            <Link
              href="/explore?sort=trending"
              className="text-sm text-gray-500 hover:text-[#6366f1] transition-colors flex items-center gap-1 group">
              مشاهده همه
              <ChevronLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="bg-white/[0.02] border border-white/[0.06] rounded-2xl overflow-hidden animate-pulse">
                  <div className="h-40 bg-white/[0.03]" />
                  <div className="p-5">
                    <div className="h-4 bg-white/[0.04] rounded w-3/4 mb-3" />
                    <div className="h-3 bg-white/[0.04] rounded w-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : trending.length === 0 ? (
            <div className="text-center py-20 bg-white/[0.02] border border-white/[0.06] rounded-2xl">
              <Sparkles className="w-12 h-12 mx-auto mb-4 text-gray-600" />
              <p className="text-lg text-gray-400">هنوز پرامپتی وجود ندارد</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {trending.map((prompt, i) => (
                <motion.div
                  key={prompt._id}
                  initial={{ opacity: 0, y: 25 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-30px" }}
                  transition={{ delay: i * 0.08, duration: 0.4 }}>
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
                    index={i}
                  />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ═══ CTA ═══ */}
      <section className="py-24 sm:py-32 px-4 sm:px-8 lg:px-16">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7 }}
          className="max-w-4xl mx-auto text-center relative">
          <div className="absolute inset-0 bg-gradient-to-r from-[#6366f1]/10 via-[#8b5cf6]/10 to-[#d946ef]/10 rounded-3xl blur-3xl opacity-40" />

          <div className="relative p-10 sm:p-16 rounded-3xl bg-white/[0.02] border border-white/[0.06] backdrop-blur-sm">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#6366f1]/10 mb-6">
              <Zap className="w-7 h-7 text-[#6366f1]" />
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white mb-5 tracking-tight">
              آماده‌اید شروع کنید؟
            </h2>
            <p className="text-gray-400/80 mb-10 max-w-lg mx-auto text-lg leading-relaxed">
              همین الان به جامعه پرامپت‌نویسان بپیوندید و پرامپت‌های خود را به
              اشتراک بگذارید
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/register">
                <Button className="group bg-[#6366f1] hover:bg-[#5558e6] text-white text-base rounded-2xl px-8 h-13 shadow-xl shadow-[#6366f1]/20 hover:shadow-[#6366f1]/40 transition-all duration-300">
                  ثبت نام رایگان
                  <ArrowUpRight className="w-5 h-5 mr-2 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Button>
              </Link>
              <Link href="/explore">
                <Button
                  variant="ghost"
                  className="text-gray-400 hover:text-white text-base h-13 rounded-2xl">
                  بدون ثبت نام کاوش کنید
                  <ChevronLeft className="w-4 h-4 mr-1" />
                </Button>
              </Link>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ═══ FOOTER ═══ */}
      <footer className="py-10 px-4 sm:px-8 lg:px-16 border-t border-white/[0.04]">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#6366f1] to-[#8b5cf6] flex items-center justify-center shadow-lg shadow-[#6366f1]/20">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="text-base font-bold text-white tracking-tight">
              ProPrompt
            </span>
          </div>
          <div className="flex items-center gap-6">
            <Link
              href="/explore"
              className="text-sm text-gray-500 hover:text-white transition-colors">
              کاوش
            </Link>
            <Link
              href="/register"
              className="text-sm text-gray-500 hover:text-white transition-colors">
              ثبت نام
            </Link>
            <Link
              href="/login"
              className="text-sm text-gray-500 hover:text-white transition-colors">
              ورود
            </Link>
          </div>
          <p className="text-xs text-gray-600">ساخته شده برای جامعه AI</p>
        </div>
      </footer>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   USER HOME (Dashboard)
   ═══════════════════════════════════════════════════════════════ */

function UserHome({
  user,
  trending,
  loading,
}: {
  user: { username: string };
  trending: Prompt[];
  loading: boolean;
}) {
  return (
    <div className="space-y-5">
      {/* Welcome */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-white">سلام {user.username}</h1>
          <p className="text-xs text-gray-500 mt-0.5">چه پرامپتی می‌سازید؟</p>
        </div>
        <Link href="/create/prompt">
          <Button className="bg-[#6366f1] hover:bg-[#5558e6] text-white text-sm rounded-lg px-4">
            <Plus className="w-4 h-4 ml-1.5" />
            جدید
          </Button>
        </Link>
      </motion.div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.05 }}
        className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {[
          { href: "/explore", label: "کاوش", icon: Compass, color: "#22c55e" },
          {
            href: "/saved",
            label: "ذخیره‌ها",
            icon: Sparkles,
            color: "#f59e0b",
          },
          {
            href: "/following",
            label: "دنبال‌شده‌ها",
            icon: TrendingUp,
            color: "#ec4899",
          },
          {
            href: "/create/prompt",
            label: "ایجاد پرامپت",
            icon: Plus,
            color: "#6366f1",
          },
        ].map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.href}
              href={action.href}
              className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#111111] border border-[#1a1a1a] text-gray-400 text-xs hover:text-white hover:border-[#333] transition-all">
              <Icon className="w-3 h-3" style={{ color: action.color }} />
              {action.label}
            </Link>
          );
        })}
      </motion.div>

      {/* Trending */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-gray-400 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#6366f1]" />
            پرطرفدار
          </h2>
          <Link
            href="/explore?sort=trending"
            className="text-xs text-gray-500 hover:text-[#6366f1] transition-colors flex items-center gap-1">
            مشاهده همه
            <ChevronLeft className="w-3 h-3" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-2.5">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="bg-[#111111] border border-[#1a1a1a] rounded-xl overflow-hidden animate-pulse">
                <div className="h-28 bg-[#1a1a1a]" />
                <div className="p-3">
                  <div className="h-3 bg-[#1a1a1a] rounded w-3/4 mb-2" />
                  <div className="h-2.5 bg-[#1a1a1a] rounded w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : trending.length === 0 ? (
          <div className="text-center py-12 bg-[#111111] border border-[#1a1a1a] rounded-xl">
            <Sparkles className="w-8 h-8 mx-auto mb-2 text-gray-600" />
            <p className="text-sm text-gray-400 mb-2">
              هنوز پرامپتی وجود ندارد
            </p>
            <Link href="/create/prompt">
              <Button className="bg-[#6366f1] hover:bg-[#5558e6] text-white text-xs rounded-lg">
                <Plus className="w-3 h-3 ml-1" />
                اولین پرامپت را بسازید
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5">
            {trending.map((prompt, i) => (
              <motion.div
                key={prompt._id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}>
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
                  index={i}
                  layout="compact"
                />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
