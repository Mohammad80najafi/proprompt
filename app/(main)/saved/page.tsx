'use client';

import { useEffect, useState, useMemo, useRef } from 'react';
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
  X,
  ChevronDown,
  Check,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import PromptCard from '@/components/prompts/PromptCard';
import { useAuth } from '@/contexts/AuthContext';

const categories = [
  { value: '', label: 'همه' },
  { value: 'programming', label: 'برنامه‌نویسی' },
  { value: 'marketing', label: 'بازاریابی' },
  { value: 'writing', label: 'نوشتن' },
  { value: 'design', label: 'طراحی' },
  { value: 'business', label: 'کسب‌وکار' },
  { value: 'ai_agents', label: 'AI Agents' },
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
  const [sortOpen, setSortOpen] = useState(false);
  const sortRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (sortRef.current && !sortRef.current.contains(e.target as Node)) {
        setSortOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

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
      <div className="space-y-4 px-1 sm:px-0">
        {/* Header skeleton */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#1a1a1a] animate-pulse" />
            <div>
              <div className="h-5 w-32 bg-[#1a1a1a] rounded animate-pulse mb-1.5" />
              <div className="h-3 w-20 bg-[#1a1a1a] rounded animate-pulse" />
            </div>
          </div>
          <div className="flex gap-1.5">
            <div className="w-8 h-8 rounded-lg bg-[#1a1a1a] animate-pulse" />
            <div className="w-8 h-8 rounded-lg bg-[#1a1a1a] animate-pulse" />
          </div>
        </div>
        {/* Search skeleton */}
        <div className="h-10 bg-[#111111] border border-[#1a1a1a] rounded-xl animate-pulse" />
        {/* Tabs skeleton */}
        <div className="flex gap-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-8 w-16 bg-[#1a1a1a] rounded-lg animate-pulse" />
          ))}
        </div>
        {/* Cards skeleton */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="bg-[#111111] border border-[#1a1a1a] rounded-xl overflow-hidden animate-pulse"
            >
              <div className="h-32 bg-[#1a1a1a]" />
              <div className="p-3.5">
                <div className="h-4 bg-[#1a1a1a] rounded w-3/4 mb-2" />
                <div className="h-3 bg-[#1a1a1a] rounded w-full mb-3" />
                <div className="flex justify-between">
                  <div className="flex gap-1.5">
                    <div className="w-4.5 h-4.5 rounded-full bg-[#1a1a1a]" />
                    <div className="h-3 w-12 bg-[#1a1a1a] rounded" />
                  </div>
                  <div className="flex gap-2">
                    <div className="h-3 w-5 bg-[#1a1a1a] rounded" />
                    <div className="h-3 w-5 bg-[#1a1a1a] rounded" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 px-1 sm:px-0">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="space-y-3"
      >
        {/* Title row */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-purple-500/10 flex items-center justify-center flex-shrink-0">
              <Bookmark className="w-4.5 h-4.5 text-purple-500" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-white leading-tight">
                ذخیره شده‌ها
              </h1>
              <p className="text-xs text-gray-500">
                {prompts.length > 0
                  ? `${prompts.length} پرامپت`
                  : 'پرامپت‌های ذخیره شده'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setViewMode('grid')}
              className={`w-8 h-8 ${
                viewMode === 'grid'
                  ? 'bg-[#6366f1]/15 text-[#6366f1]'
                  : 'text-gray-500 hover:text-white'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setViewMode('list')}
              className={`w-8 h-8 ${
                viewMode === 'list'
                  ? 'bg-[#6366f1]/15 text-[#6366f1]'
                  : 'text-gray-500 hover:text-white'
              }`}
            >
              <List className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500" />
          <Input
            type="search"
            placeholder="جستجو..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pr-8 pl-8 h-8 bg-[#111111] border-[#1a1a1a] text-white text-xs rounded-lg"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-1 overflow-x-auto pb-0.5 scrollbar-none min-w-0">
            {categories.map((cat) => (
              <button
                key={cat.value}
                onClick={() => setCategory(cat.value)}
                className={`flex-shrink-0 px-3 py-1 rounded-full text-xs transition-all relative ${
                  category === cat.value
                    ? 'text-[#6366f1] font-medium'
                    : 'text-gray-500 hover:text-gray-300'
                }`}
              >
                {cat.label}
                {category === cat.value && (
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#6366f1]" />
                )}
              </button>
            ))}
          </div>
          <div className="flex-shrink-0 relative" ref={sortRef}>
            <button
              onClick={() => setSortOpen(!sortOpen)}
              className="flex items-center gap-1.5 bg-[#111111] border border-[#1a1a1a] text-gray-400 text-xs px-2.5 py-1 rounded-lg cursor-pointer hover:border-[#333] transition-colors"
            >
              <SlidersHorizontal className="w-3 h-3" />
              <span>{sortOptions.find((o) => o.value === sort)?.label}</span>
              <ChevronDown className={`w-3 h-3 transition-transform ${sortOpen ? 'rotate-180' : ''}`} />
            </button>
            {sortOpen && (
              <div className="absolute top-full mt-1 left-0 w-40 bg-[#111111] border border-[#1a1a1a] rounded-xl shadow-xl shadow-black/40 overflow-hidden z-50">
                {sortOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => {
                      setSort(option.value);
                      setSortOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 text-xs transition-colors ${
                      sort === option.value
                        ? 'text-[#6366f1] bg-[#6366f1]/5'
                        : 'text-gray-400 hover:text-white hover:bg-[#1a1a1a]'
                    }`}
                  >
                    <span>{option.label}</span>
                    {sort === option.value && <Check className="w-3 h-3" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Content */}
      {prompts.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-16 h-16 rounded-2xl bg-[#111111] border border-[#1a1a1a] flex items-center justify-center mx-auto mb-5">
            <Bookmark className="w-7 h-7 text-gray-600" />
          </div>
          <p className="text-gray-400 text-base mb-1.5">
            هنوز پرامپتی ذخیره نکرده‌اید
          </p>
          <p className="text-gray-500 text-xs mb-5">
            پرامپت‌های مورد علاقه خود را ذخیره کنید
          </p>
          <Link href="/explore">
            <Button
              size="sm"
              className="bg-[#6366f1] hover:bg-[#5558e6] text-white"
            >
              کاوش کنید
            </Button>
          </Link>
        </div>
      ) : filteredPrompts.length === 0 ? (
        <div className="text-center py-20">
          <Search className="w-10 h-10 mx-auto mb-3 text-gray-600" />
          <p className="text-gray-400 text-base mb-1">نتیجه‌ای یافت نشد</p>
          <p className="text-gray-500 text-xs">
            فیلترها یا عبارت جستجو را تغییر دهید
          </p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5">
          {filteredPrompts.map((prompt, index) => (
            <motion.div
              key={prompt._id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: index * 0.04 }}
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
                layout="compact"
              />
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleUnsave(prompt._id);
                }}
                disabled={unsaving === prompt._id}
                className="absolute top-2.5 left-2.5 z-10 w-7 h-7 rounded-md bg-black/60 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover/card:opacity-100 transition-all hover:bg-red-500/80 disabled:opacity-50"
                aria-label="حذف از ذخیره شده‌ها"
              >
                <Trash2 className="w-3.5 h-3.5 text-white" />
              </button>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredPrompts.map((prompt, index) => (
            <motion.div
              key={prompt._id}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.25, delay: index * 0.04 }}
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
                className="absolute top-1/2 -translate-y-1/2 left-3 z-10 w-7 h-7 rounded-md bg-black/60 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover/card:opacity-100 transition-all hover:bg-red-500/80 disabled:opacity-50"
                aria-label="حذف از ذخیره شده‌ها"
              >
                <Trash2 className="w-3.5 h-3.5 text-white" />
              </button>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
