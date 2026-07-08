'use client';

import { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Bookmark,
  Search,
  SlidersHorizontal,
  LayoutGrid,
  List,
  Trash2,
  Calendar,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import PromptCard from '@/components/prompts/PromptCard';
import { useAuth } from '@/contexts/AuthContext';

const categories = [
  { value: '', label: 'همه' },
  { value: 'programming', label: 'برنامه‌نویسی' },
  { value: 'marketing', label: 'بازاریابی' },
  { value: 'writing', label: 'نوشتن' },
  { value: 'design', label: 'طراحی' },
  { value: 'business', label: 'کسب‌وکار' },
  { value: 'ai_agents', label: 'عامل‌های هوش مصنوعی' },
];

const sortOptions = [
  { value: 'newest', label: 'جدیدترین' },
  { value: 'oldest', label: 'قدیمی‌ترین' },
  { value: 'highest_rated', label: 'بالاترین امتیاز' },
  { value: 'most_liked', label: 'محبوب‌ترین' },
  { value: 'most_forked', label: 'بیشترین فورک' },
];

interface SavedPrompt {
  _id: string;
  title: string;
  description: string;
  images?: string[];
  category: string;
  tags?: string[];
  creatorId: {
    username: string;
    avatar: string;
  };
  likes: string[];
  forkCount: number;
  rating: number;
  createdAt: string;
}

function formatDate(dateStr: string) {
  try {
    return new Date(dateStr).toLocaleDateString('fa-IR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return '';
  }
}

export default function SavedPage() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading: authLoading } = useAuth();
  const [prompts, setPrompts] = useState<SavedPrompt[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('newest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [unsaving, setUnsaving] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [user, authLoading, router, pathname]);

  useEffect(() => {
    if (user) {
      fetch('/api/social/save')
        .then((res) => res.json())
        .then((data) => {
          setPrompts(data.prompts || []);
        })
        .catch((err) => {
          console.error('Error fetching saved prompts:', err);
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, [user]);

  const handleUnsave = async (promptId: string) => {
    setUnsaving(promptId);
    try {
      const res = await fetch('/api/social/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ promptId }),
      });
      const data = await res.json();
      if (!data.saved) {
        setPrompts((prev) => prev.filter((p) => p._id !== promptId));
      }
    } catch (err) {
      console.error('Error unsaving prompt:', err);
    } finally {
      setUnsaving(null);
    }
  };

  const filteredPrompts = useMemo(() => {
    let result = [...prompts];

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }

    if (category) {
      result = result.filter((p) => p.category === category);
    }

    switch (sort) {
      case 'oldest':
        result.sort(
          (a, b) =>
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );
        break;
      case 'highest_rated':
        result.sort((a, b) => b.rating - a.rating);
        break;
      case 'most_liked':
        result.sort((a, b) => b.likes.length - a.likes.length);
        break;
      case 'most_forked':
        result.sort((a, b) => b.forkCount - a.forkCount);
        break;
      case 'newest':
      default:
        result.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        break;
    }

    return result;
  }, [prompts, search, category, sort]);

  if (authLoading || loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-[#1a1a1a] animate-pulse" />
          <div>
            <div className="h-7 w-40 bg-[#1a1a1a] rounded animate-pulse mb-2" />
            <div className="h-4 w-56 bg-[#1a1a1a] rounded animate-pulse" />
          </div>
        </div>
        <div className="h-12 bg-[#111111] border border-[#1a1a1a] rounded-xl animate-pulse mb-6" />
        <div className="flex gap-4 mb-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-9 w-20 bg-[#1a1a1a] rounded-lg animate-pulse" />
          ))}
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="bg-[#111111] border border-[#1a1a1a] rounded-xl p-5 animate-pulse"
            >
              <div className="h-40 bg-[#1a1a1a] rounded-lg mb-4" />
              <div className="h-4 bg-[#1a1a1a] rounded w-1/3 mb-3" />
              <div className="h-5 bg-[#1a1a1a] rounded w-2/3 mb-2" />
              <div className="h-3 bg-[#1a1a1a] rounded w-full mb-2" />
              <div className="h-3 bg-[#1a1a1a] rounded w-4/5" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
              <Bookmark className="w-5 h-5 text-purple-500" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white">
                ذخیره شده‌ها
              </h1>
              <p className="text-sm text-gray-400">
                {prompts.length > 0
                  ? `${prompts.length} پرامپت ذخیره شده`
                  : 'پرامپت‌های ذخیره شده شما'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant={viewMode === 'grid' ? 'default' : 'outline'}
              size="icon"
              onClick={() => setViewMode('grid')}
              className={
                viewMode === 'grid'
                  ? 'bg-[#6366f1]'
                  : 'border-[#333333] text-white'
              }
            >
              <LayoutGrid className="w-4 h-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'default' : 'outline'}
              size="icon"
              onClick={() => setViewMode('list')}
              className={
                viewMode === 'list'
                  ? 'bg-[#6366f1]'
                  : 'border-[#333333] text-white'
              }
            >
              <List className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="relative mb-6">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
          <Input
            type="search"
            placeholder="جستجو در ذخیره شده‌ها..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pr-12 bg-[#111111] border-[#1a1a1a] text-white h-12"
          />
        </div>

        <div className="flex flex-wrap items-center gap-4 mb-6">
          <Tabs value={category} onValueChange={setCategory}>
            <TabsList className="bg-[#111111] border border-[#1a1a1a]">
              {categories.map((cat) => (
                <TabsTrigger
                  key={cat.value}
                  value={cat.value}
                  className="data-[state=active]:bg-[#6366f1]"
                >
                  {cat.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-gray-500" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="h-9 px-3 rounded-md bg-[#111111] border border-[#1a1a1a] text-white text-sm"
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </motion.div>

      {prompts.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-20 h-20 rounded-2xl bg-[#111111] border border-[#1a1a1a] flex items-center justify-center mx-auto mb-6">
            <Bookmark className="w-10 h-10 text-gray-600" />
          </div>
          <p className="text-gray-400 text-lg mb-2">
            هنوز پرامپتی ذخیره نکرده‌اید
          </p>
          <p className="text-gray-500 text-sm mb-6">
            پرامپت‌های مورد علاقه خود را ذخیره کنید تا بعداً به آن‌ها دسترسی
            داشته باشید
          </p>
          <Link href="/explore">
            <Button className="bg-[#6366f1] hover:bg-[#5558e6] text-white">
              کاوش کنید
            </Button>
          </Link>
        </div>
      ) : filteredPrompts.length === 0 ? (
        <div className="text-center py-16">
          <Search className="w-12 h-12 mx-auto mb-4 text-gray-600" />
          <p className="text-gray-400 text-lg mb-2">
            نتیجه‌ای یافت نشد
          </p>
          <p className="text-gray-500 text-sm">
            فیلترها را تغییر دهید یا عبارت جستجو را اصلاح کنید
          </p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredPrompts.map((prompt, index) => (
            <motion.div
              key={prompt._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
              className="relative group/card"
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
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleUnsave(prompt._id);
                }}
                disabled={unsaving === prompt._id}
                className="absolute top-3 left-3 z-10 w-8 h-8 rounded-lg bg-black/60 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover/card:opacity-100 transition-all hover:bg-red-500/80 disabled:opacity-50"
                aria-label="حذف از ذخیره شده‌ها"
              >
                <Trash2 className="w-4 h-4 text-white" />
              </button>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredPrompts.map((prompt, index) => (
            <motion.div
              key={prompt._id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
              className="relative group/card"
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
                layout="list"
              />
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleUnsave(prompt._id);
                }}
                disabled={unsaving === prompt._id}
                className="absolute top-1/2 -translate-y-1/2 left-4 z-10 w-8 h-8 rounded-lg bg-black/60 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover/card:opacity-100 transition-all hover:bg-red-500/80 disabled:opacity-50"
                aria-label="حذف از ذخیره شده‌ها"
              >
                <Trash2 className="w-4 h-4 text-white" />
              </button>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
