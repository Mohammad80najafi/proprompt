'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Star, Heart, GitFork } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface PromptCardProps {
  id: string;
  title: string;
  description: string;
  category: string;
  creator: {
    username: string;
    avatar?: string;
  };
  rating: number;
  likes: number;
  forks: number;
  index?: number;
}

const categoryLabels: Record<string, string> = {
  programming: 'برنامه‌نویسی',
  marketing: 'بازاریابی',
  writing: 'نوشتن',
  design: 'طراحی',
  business: 'کسب‌وکار',
  ai_agents: 'عامل‌های هوش مصنوعی',
};

export default function PromptCard({
  id,
  title,
  description,
  category,
  creator,
  rating,
  likes,
  forks,
  index = 0,
}: PromptCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.1 }}
    >
      <Link href={`/prompt/${id}`}>
        <Card className="bg-[#111111] border-[#1a1a1a] h-full hover:border-[#6366f1]/50 transition-colors cursor-pointer group">
          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-4">
              <Badge variant="secondary" className="bg-[#6366f1]/10 text-[#6366f1]">
                {categoryLabels[category] || category}
              </Badge>
              <div className="flex items-center gap-1 text-yellow-500">
                <Star className="w-4 h-4 fill-current" />
                <span className="text-sm">{rating.toFixed(1)}</span>
              </div>
            </div>
            <h3 className="text-lg font-bold text-white mb-2 group-hover:text-[#6366f1] transition-colors">
              {title}
            </h3>
            <p className="text-sm text-gray-400 mb-4 line-clamp-2">{description}</p>
            <div className="flex items-center justify-between">
              <Link href={`/profile/${creator.username}`} className="flex items-center gap-2 hover:opacity-80 transition-opacity" onClick={(e) => e.stopPropagation()}>
                <Avatar className="w-6 h-6">
                  <AvatarImage src={creator.avatar} />
                  <AvatarFallback className="bg-[#6366f1] text-white text-xs">
                    {creator.username[0].toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm text-gray-400 hover:text-[#6366f1] transition-colors">{creator.username}</span>
              </Link>
              <div className="flex items-center gap-3 text-xs text-gray-500">
                <span className="flex items-center gap-1">
                  <Heart className="w-3 h-3" />
                  {likes}
                </span>
                <span className="flex items-center gap-1">
                  <GitFork className="w-3 h-3" />
                  {forks}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </Link>
    </motion.div>
  );
}
