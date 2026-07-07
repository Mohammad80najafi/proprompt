'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { Users, Star, GitFork, Heart } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';

interface FollowingPrompt {
  _id: string;
  title: string;
  description: string;
  category: string;
  creatorId: {
    _id: string;
    username: string;
    avatar: string;
  };
  likes: string[];
  forkCount: number;
  rating: number;
  createdAt: string;
}

export default function FollowingPage() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading: authLoading } = useAuth();
  const [prompts, setPrompts] = useState<FollowingPrompt[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [user, authLoading, router, pathname]);

  useEffect(() => {
    if (user) {
      fetch('/api/social/following')
        .then((res) => res.json())
        .then((data) => {
          setPrompts(data.prompts || []);
        })
        .catch((err) => {
          console.error('Error fetching following feed:', err);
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
          <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center">
            <Users className="w-5 h-5 text-green-500" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">دنبال شده‌ها</h1>
            <p className="text-sm text-gray-400">آخرین پرامپت‌های کاربرانی که دنبال می‌کنید</p>
          </div>
        </div>
      </motion.div>

      {prompts.length === 0 ? (
        <div className="text-center py-16">
          <Users className="w-12 h-12 mx-auto mb-4 text-gray-600" />
          <p className="text-gray-400 text-lg mb-2">هنوز کسی را دنبال نکرده‌اید</p>
          <p className="text-gray-500 text-sm mb-4">کاربران مورد علاقه خود را دنبال کنید تا پرامپت‌هایشان را ببینید</p>
          <Link href="/explore">
            <Button className="bg-[#6366f1] hover:bg-[#5558e6] text-white">کاوش کنید</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {prompts.map((prompt, index) => (
            <motion.div
              key={prompt._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
            >
              <Link href={`/prompt/${prompt._id}`}>
                <Card className="bg-[#111111] border-[#1a1a1a] hover:border-[#6366f1]/50 transition-colors cursor-pointer">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <Avatar className="w-10 h-10">
                        <AvatarImage src={prompt.creatorId.avatar} />
                        <AvatarFallback className="bg-[#6366f1] text-white">
                          {prompt.creatorId.username[0].toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-medium text-white">{prompt.creatorId.username}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(prompt.createdAt).toLocaleDateString('fa-IR')}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 mb-3">
                      <Badge variant="secondary" className="bg-[#6366f1]/10 text-[#6366f1]">
                        {prompt.category}
                      </Badge>
                      <div className="flex items-center gap-1 text-yellow-500">
                        <Star className="w-4 h-4 fill-current" />
                        <span className="text-sm">{prompt.rating.toFixed(1)}</span>
                      </div>
                    </div>
                    <h3 className="text-lg font-bold text-white mb-2">{prompt.title}</h3>
                    <p className="text-sm text-gray-400 mb-4">{prompt.description}</p>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <Heart className="w-3 h-3" />
                        {prompt.likes.length}
                      </span>
                      <span className="flex items-center gap-1">
                        <GitFork className="w-3 h-3" />
                        {prompt.forkCount}
                      </span>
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
