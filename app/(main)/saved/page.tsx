'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { Bookmark, Star, GitFork, Heart, Trash2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';

interface SavedPrompt {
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

export default function SavedPage() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading: authLoading } = useAuth();
  const [prompts, setPrompts] = useState<SavedPrompt[]>([]);
  const [loading, setLoading] = useState(true);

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

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-gray-400">در حال بارگذاری...</div>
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
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
            <Bookmark className="w-5 h-5 text-purple-500" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">ذخیره شده‌ها</h1>
            <p className="text-sm text-gray-400">پرامپت‌های ذخیره شده شما</p>
          </div>
        </div>
      </motion.div>

      {prompts.length === 0 ? (
        <div className="text-center py-16">
          <Bookmark className="w-12 h-12 mx-auto mb-4 text-gray-600" />
          <p className="text-gray-400 text-lg mb-2">هنوز پرامپتی ذخیره نکرده‌اید</p>
          <p className="text-gray-500 text-sm mb-4">پرامپت‌های مورد علاقه خود را ذخیره کنید</p>
          <Link href="/explore">
            <Button className="bg-[#6366f1] hover:bg-[#5558e6] text-white">کاوش کنید</Button>
          </Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {prompts.map((prompt, index) => (
            <motion.div
              key={prompt._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
            >
              <Card className="bg-[#111111] border-[#1a1a1a] hover:border-[#6366f1]/50 transition-colors">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <Badge variant="secondary" className="bg-[#6366f1]/10 text-[#6366f1]">
                      {prompt.category}
                    </Badge>
                    <Button variant="ghost" size="icon" className="text-gray-400 hover:text-red-500">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                  <Link href={`/prompt/${prompt._id}`}>
                    <h3 className="text-lg font-bold text-white mb-2 hover:text-[#6366f1] transition-colors">
                      {prompt.title}
                    </h3>
                  </Link>
                  <p className="text-sm text-gray-400 mb-4 line-clamp-2">{prompt.description}</p>
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <div className="flex items-center gap-2">
                      <Avatar className="w-5 h-5">
                        <AvatarImage src={prompt.creatorId.avatar} />
                        <AvatarFallback className="bg-[#6366f1] text-white text-xs">
                          {prompt.creatorId.username[0].toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <span>{prompt.creatorId.username}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1">
                        <Star className="w-3 h-3 text-yellow-500" />
                        {prompt.rating.toFixed(1)}
                      </span>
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
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
