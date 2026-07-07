'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Search, Star, GitFork, Heart, SlidersHorizontal } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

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
        <h1 className="text-3xl font-bold text-white mb-6">کاوش در پرامپت‌ها</h1>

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
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="bg-[#111111] border-[#1a1a1a] animate-pulse">
              <CardContent className="p-6">
                <div className="h-4 bg-[#1a1a1a] rounded w-1/3 mb-4" />
                <div className="h-6 bg-[#1a1a1a] rounded w-2/3 mb-2" />
                <div className="h-4 bg-[#1a1a1a] rounded w-full mb-4" />
                <div className="h-4 bg-[#1a1a1a] rounded w-1/2" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : prompts.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-gray-400 text-lg">پرامپتی یافت نشد</p>
        </div>
      ) : (
        <>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {prompts.map((prompt, index) => (
              <motion.div
                key={prompt._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                <Link href={`/prompt/${prompt._id}`}>
                  <Card className="bg-[#111111] border-[#1a1a1a] h-full hover:border-[#6366f1]/50 transition-colors cursor-pointer">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <Badge variant="secondary" className="bg-[#6366f1]/10 text-[#6366f1]">
                          {categories.find((c) => c.value === prompt.category)?.label || prompt.category}
                        </Badge>
                        <div className="flex items-center gap-1 text-yellow-500">
                          <Star className="w-4 h-4 fill-current" />
                          <span className="text-sm">{prompt.rating.toFixed(1)}</span>
                        </div>
                      </div>
                      <h3 className="text-lg font-bold text-white mb-2">{prompt.title}</h3>
                      <p className="text-sm text-gray-400 mb-4 line-clamp-2">{prompt.description}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Avatar className="w-6 h-6">
                            <AvatarImage src={prompt.creatorId.avatar} />
                            <AvatarFallback className="bg-[#6366f1] text-white text-xs">
                              {prompt.creatorId.username[0].toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-sm text-gray-400">{prompt.creatorId.username}</span>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-gray-500">
                          <span className="flex items-center gap-1">
                            <Heart className="w-3 h-3" />
                            {prompt.likes.length}
                          </span>
                          <span className="flex items-center gap-1">
                            <GitFork className="w-3 h-3" />
                            {prompt.forkCount}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>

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
