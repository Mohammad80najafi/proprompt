'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { TrendingUp, Star, GitFork, Heart } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

const categories = [
  { value: 'programming', label: 'برنامه‌نویسی' },
  { value: 'marketing', label: 'بازاریابی' },
  { value: 'writing', label: 'نوشتن' },
  { value: 'design', label: 'طراحی' },
  { value: 'business', label: 'کسب‌وکار' },
  { value: 'ai_agents', label: 'عامل‌های هوش مصنوعی' },
];

interface Prompt {
  _id: string;
  title: string;
  description: string;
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

export default function TrendingPage() {
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTrending = async () => {
      try {
        const response = await fetch('/api/prompts?sort=trending&limit=20');
        const data = await response.json();
        setPrompts(data.prompts);
      } catch (error) {
        console.error('Error fetching trending:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTrending();
  }, []);

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-orange-500" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">پرطرفدارها</h1>
            <p className="text-sm text-gray-400">محبوب‌ترین پرامپت‌های این هفته</p>
          </div>
        </div>
      </motion.div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <Card key={i} className="bg-[#111111] border-[#1a1a1a] animate-pulse">
              <CardContent className="p-6">
                <div className="h-6 bg-[#1a1a1a] rounded w-1/3 mb-4" />
                <div className="h-4 bg-[#1a1a1a] rounded w-2/3 mb-2" />
                <div className="h-4 bg-[#1a1a1a] rounded w-1/2" />
              </CardContent>
            </Card>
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
              <Link href={`/prompt/${prompt._id}`}>
                <Card className="bg-[#111111] border-[#1a1a1a] hover:border-[#6366f1]/50 transition-colors cursor-pointer">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-[#1a1a1a] flex items-center justify-center text-2xl font-bold text-[#6366f1]">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <Badge variant="secondary" className="bg-[#6366f1]/10 text-[#6366f1]">
                            {categories.find((c) => c.value === prompt.category)?.label}
                          </Badge>
                          <div className="flex items-center gap-1 text-yellow-500">
                            <Star className="w-4 h-4 fill-current" />
                            <span className="text-sm">{prompt.rating.toFixed(1)}</span>
                          </div>
                        </div>
                        <h3 className="text-lg font-bold text-white mb-1">{prompt.title}</h3>
                        <p className="text-sm text-gray-400 mb-3">{prompt.description}</p>
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          <div className="flex items-center gap-2">
                            <Avatar className="w-5 h-5">
                              <AvatarImage src={prompt.creatorId.avatar} />
                              <AvatarFallback className="bg-[#6366f1] text-white text-xs">
                                {prompt.creatorId.username[0].toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <span>{prompt.creatorId.username}</span>
                          </div>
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
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
