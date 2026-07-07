'use client';

import Link from 'next/link';
import { TrendingUp, Star, Users } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';

const trendingPrompts = [
  {
    id: '1',
    title: 'ساخت وبسایت با Next.js',
    category: 'برنامه‌نویسی',
    rating: 4.8,
    forks: 124,
  },
  {
    id: '2',
    title: 'تولید محتوای بازاریابی',
    category: 'بازاریابی',
    rating: 4.6,
    forks: 89,
  },
  {
    id: '3',
    title: 'طراحی رابط کاربری حرفه‌ای',
    category: 'طراحی',
    rating: 4.9,
    forks: 156,
  },
];

const popularCreators = [
  {
    id: '1',
    username: 'ali_dev',
    avatar: '',
    prompts: 45,
    followers: 1230,
  },
  {
    id: '2',
    username: 'sara_ai',
    avatar: '',
    prompts: 32,
    followers: 890,
  },
  {
    id: '3',
    username: 'mehdi_code',
    avatar: '',
    prompts: 28,
    followers: 670,
  },
];

export default function RightSidebar() {
  return (
    <aside className="hidden xl:block w-80 space-y-6">
      <Card className="bg-[#111111] border-[#1a1a1a]">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-gray-400 flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            پرامپت‌های پرطرفدار
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {trendingPrompts.map((prompt) => (
            <Link key={prompt.id} href={`/prompt/${prompt.id}`}>
              <div className="p-3 rounded-lg bg-[#1a1a1a] hover:bg-[#222222] transition-colors">
                <h4 className="text-sm font-medium text-white mb-2">{prompt.title}</h4>
                <div className="flex items-center gap-3 text-xs text-gray-500">
                  <Badge variant="secondary" className="bg-[#222222] text-gray-400">
                    {prompt.category}
                  </Badge>
                  <span className="flex items-center gap-1">
                    <Star className="w-3 h-3 text-yellow-500" />
                    {prompt.rating}
                  </span>
                  <span>{prompt.forks} فورک</span>
                </div>
              </div>
            </Link>
          ))}
        </CardContent>
      </Card>

      <Card className="bg-[#111111] border-[#1a1a1a]">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-gray-400 flex items-center gap-2">
            <Users className="w-4 h-4" />
            خالقان محبوب
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {popularCreators.map((creator) => (
            <Link key={creator.id} href={`/profile/${creator.username}`}>
              <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-[#1a1a1a] transition-colors">
                <Avatar className="w-10 h-10">
                  <AvatarImage src={creator.avatar} />
                  <AvatarFallback className="bg-[#6366f1] text-white">
                    {creator.username[0].toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white">{creator.username}</p>
                  <p className="text-xs text-gray-500">
                    {creator.prompts} پرامپت • {creator.followers} دنبال‌کننده
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </CardContent>
      </Card>
    </aside>
  );
}
