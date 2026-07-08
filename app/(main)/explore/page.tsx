'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Search, SlidersHorizontal, LayoutGrid, List } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import PromptCard from '@/components/prompts/PromptCard';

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
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-white">کاوش در پرامپت‌ها</h1>
          <div className="flex items-center gap-2">
            <Button
              variant={viewMode === 'grid' ? 'default' : 'outline'}
              size="icon"
              onClick={() => setViewMode('grid')}
              className={viewMode === 'grid' ? 'bg-[#6366f1]' : 'border-[#333333] text-white'}
            >
              <LayoutGrid className="w-4 h-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'default' : 'outline'}
              size="icon"
              onClick={() => setViewMode('list')}
              className={viewMode === 'list' ? 'bg-[#6366f1]' : 'border-[#333333] text-white'}
            >
              <List className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <form onSubmit={handleSearch} className="mb-6">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
            <Input
              type="search"
              placeholder="جستجوی پرامپت..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pr-12 bg-[#111111] border-[#1a1a1a] text-white h-12"
            />
          </div>
        </form>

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

      {loading ? (
        <div className={viewMode === 'grid' 
          ? "grid md:grid-cols-2 lg:grid-cols-3 gap-5"
          : "space-y-4"
        }>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className={`bg-[#111111] border border-[#1a1a1a] rounded-xl animate-pulse ${
              viewMode === 'grid' ? 'p-5' : 'flex gap-4 p-4'
            }`}>
              {viewMode === 'grid' ? (
                <>
                  <div className="h-40 bg-[#1a1a1a] rounded-lg mb-4" />
                  <div className="h-4 bg-[#1a1a1a] rounded w-1/3 mb-3" />
                  <div className="h-5 bg-[#1a1a1a] rounded w-2/3 mb-2" />
                  <div className="h-3 bg-[#1a1a1a] rounded w-full mb-2" />
                  <div className="h-3 bg-[#1a1a1a] rounded w-4/5" />
                </>
              ) : (
                <>
                  <div className="w-32 h-24 bg-[#1a1a1a] rounded-lg flex-shrink-0" />
                  <div className="flex-1">
                    <div className="h-4 bg-[#1a1a1a] rounded w-1/4 mb-2" />
                    <div className="h-5 bg-[#1a1a1a] rounded w-2/3 mb-2" />
                    <div className="h-3 bg-[#1a1a1a] rounded w-full" />
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      ) : prompts.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-gray-400 text-lg">پرامپتی یافت نشد</p>
        </div>
      ) : (
        <>
          {viewMode === 'grid' ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {prompts.map((prompt, index) => (
                <motion.div
                  key={prompt._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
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
            <div className="space-y-4">
              {prompts.map((prompt, index) => (
                <motion.div
                  key={prompt._id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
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
            <div className="flex items-center justify-center gap-2 mt-8">
              <Button
                variant="outline"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="border-[#333333] text-white"
              >
                قبلی
              </Button>
              <span className="text-gray-400 text-sm">
                صفحه {page} از {totalPages}
              </span>
              <Button
                variant="outline"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="border-[#333333] text-white"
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
