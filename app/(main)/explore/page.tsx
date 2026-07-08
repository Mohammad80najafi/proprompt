'use client';

import { useEffect, useState, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Search, SlidersHorizontal, LayoutGrid, List, X, ChevronDown, Check } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import PromptCard from '@/components/prompts/PromptCard';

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
  { value: 'trending', label: 'پرطرفدار' },
  { value: 'most_forked', label: 'بیشترین فورک' },
  { value: 'highest_rated', label: 'بالاترین امتیاز' },
];

interface Prompt {
  _id: string;
  title: string;
  description: string;
  images?: string[];
  category: string;
  tags: string[];
  creatorId: {
    username: string;
    avatar: string;
  };
  likes: string[];
  forkCount: number;
  rating: number;
  createdAt: string;
}

export default function ExplorePage() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(initialQuery);
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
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
    const fetchPrompts = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (search) params.set('q', search);
        if (category) params.set('category', category);
        params.set('sort', sort);
        params.set('page', page.toString());

        const response = await fetch(`/api/prompts?${params}`);
        const data = await response.json();
        setPrompts(data.prompts);
        setTotalPages(data.pagination.pages);
      } catch (error) {
        console.error('Error fetching prompts:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPrompts();
  }, [search, category, sort, page]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
  };

  return (
    <div className="space-y-4 px-1 sm:px-0">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="space-y-3"
      >
        {/* Title row */}
        <div className="flex items-center justify-between">
          <h1 className="text-lg sm:text-xl font-bold text-white">
            کاوش در پرامپت‌ها
          </h1>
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
        <form onSubmit={handleSearch} className="relative">
          <Search className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500" />
          <Input
            type="search"
            placeholder="جستجوی پرامپت..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pr-8 pl-8 h-8 bg-[#111111] border-[#1a1a1a] text-white text-xs rounded-lg"
          />
          {search && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setPage(1);
              }}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </form>

        {/* Filters */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-1 overflow-x-auto pb-0.5 scrollbar-none min-w-0">
            {categories.map((cat) => (
              <button
                key={cat.value}
                onClick={() => {
                  setCategory(cat.value);
                  setPage(1);
                }}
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
                      setPage(1);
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

      {loading ? (
        <div
          className={
            viewMode === 'grid'
              ? 'grid grid-cols-2 lg:grid-cols-3 gap-2.5'
              : 'space-y-2.5'
          }
        >
          {[1, 2, 3, 4, 5, 6].map((i) =>
            viewMode === 'grid' ? (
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
                      <div className="w-5 h-5 rounded-full bg-[#1a1a1a]" />
                      <div className="h-3 w-12 bg-[#1a1a1a] rounded" />
                    </div>
                    <div className="flex gap-2">
                      <div className="h-3 w-5 bg-[#1a1a1a] rounded" />
                      <div className="h-3 w-5 bg-[#1a1a1a] rounded" />
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div
                key={i}
                className="bg-[#111111] border border-[#1a1a1a] rounded-xl flex gap-4 p-4 animate-pulse"
              >
                <div className="w-32 h-24 bg-[#1a1a1a] rounded-lg flex-shrink-0" />
                <div className="flex-1">
                  <div className="h-4 bg-[#1a1a1a] rounded w-1/4 mb-2" />
                  <div className="h-5 bg-[#1a1a1a] rounded w-2/3 mb-2" />
                  <div className="h-3 bg-[#1a1a1a] rounded w-full" />
                </div>
              </div>
            )
          )}
        </div>
      ) : prompts.length === 0 ? (
        <div className="text-center py-20">
          <Search className="w-10 h-10 mx-auto mb-3 text-gray-600" />
          <p className="text-gray-400 text-base mb-1">پرامپتی یافت نشد</p>
          <p className="text-gray-500 text-xs">
            فیلترها یا عبارت جستجو را تغییر دهید
          </p>
        </div>
      ) : (
        <>
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5">
              {prompts.map((prompt, index) => (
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
          ) : (
            <div className="space-y-2.5">
              {prompts.map((prompt, index) => (
                <motion.div
                  key={prompt._id}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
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
                    layout="list"
                  />
                </motion.div>
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-6">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="border-[#333333] text-white text-xs"
              >
                قبلی
              </Button>
              <span className="text-gray-400 text-xs">
                {page} / {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="border-[#333333] text-white text-xs"
              >
                بعدی
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
