'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Star,
  Heart,
  Copy,
  Check,
  ArrowLeft,
  Cpu,
  GitBranch,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/contexts/AuthContext';

interface SkillData {
  _id: string;
  name: string;
  description: string;
  instructions: string;
  workflow: string;
  dependencies: string[];
  creatorId: {
    _id: string;
    username: string;
    avatar: string;
    rank: string;
  };
  version: number;
  rating: number;
  likes: string[];
  likesCount: number;
  createdAt: string;
}

export default function SkillDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useAuth();
  const [skill, setSkill] = useState<SkillData | null>(null);
  const [loading, setLoading] = useState(true);
  const [liked, setLiked] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchSkill = async () => {
      try {
        const { id } = await params;
        const response = await fetch(`/api/skills/${id}`);
        if (!response.ok) throw new Error('مهارت یافت نشد');
        const data = await response.json();
        setSkill(data.skill);
        if (user) {
          setLiked(data.skill.likes.includes(user.id));
        }
      } catch {
        router.push('/explore');
      } finally {
        setLoading(false);
      }
    };

    fetchSkill();
  }, [params, user, router]);

  const handleLike = async () => {
    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }
    try {
      const response = await fetch('/api/social/like', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetId: skill?._id, targetType: 'skill' }),
      });
      if (response.ok) {
        const data = await response.json();
        setLiked(data.liked);
        setSkill((prev) => {
          if (!prev) return prev;
          const likes = data.liked
            ? [...prev.likes, user.id]
            : prev.likes.filter((id) => id !== user.id);
          const likesCount = data.liked ? prev.likesCount + 1 : prev.likesCount - 1;
          return { ...prev, likes, likesCount };
        });
      }
    } catch (error) {
      console.error('Like error:', error);
    }
  };

  const handleCopy = () => {
    if (skill) {
      navigator.clipboard.writeText(skill.instructions);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-gray-400">در حال بارگذاری...</div>
      </div>
    );
  }

  if (!skill) return null;

  return (
    <div className="max-w-4xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Button
          variant="ghost"
          onClick={() => router.back()}
          className="mb-6 text-gray-400 hover:text-white"
        >
          <ArrowLeft className="w-4 h-4 ml-2" />
          بازگشت
        </Button>

        <div className="flex items-start justify-between mb-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Badge variant="secondary" className="bg-purple-500/10 text-purple-500">
                <Cpu className="w-3 h-3 ml-1" />
                مهارت
              </Badge>
              <span className="text-sm text-gray-500">
                نسخه {skill.version}
              </span>
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">{skill.name}</h1>
            <p className="text-gray-400">{skill.description}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 mb-8">
          <div className="flex items-center gap-3">
            <Avatar className="w-10 h-10">
              <AvatarImage src={skill.creatorId.avatar} />
              <AvatarFallback className="bg-[#6366f1] text-white">
                {skill.creatorId.username[0].toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm font-medium text-white">{skill.creatorId.username}</p>
              <p className="text-xs text-gray-500">{skill.creatorId.rank}</p>
            </div>
          </div>

          <Separator orientation="vertical" className="h-8 bg-[#333333]" />

          <div className="flex items-center gap-4 text-sm text-gray-400">
            <span className="flex items-center gap-1">
              <Star className="w-4 h-4 text-yellow-500" />
              {skill.rating.toFixed(1)}
            </span>
            <span className="flex items-center gap-1">
              <Heart className={`w-4 h-4 ${liked ? 'fill-red-500 text-red-500' : ''}`} />
              {skill.likesCount}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 mb-8">
          <Button
            variant={liked ? 'default' : 'outline'}
            onClick={handleLike}
            className={liked ? 'bg-red-500 hover:bg-red-600' : 'border-[#333333] text-white'}
          >
            <Heart className={`w-4 h-4 ml-2 ${liked ? 'fill-current' : ''}`} />
            {liked ? 'لایک شده' : 'لایک'}
          </Button>
          <Button variant="outline" className="border-[#333333] text-white">
            <GitBranch className="w-4 h-4 ml-2" />
            فورک
          </Button>
        </div>

        <Tabs defaultValue="instructions" className="mb-8">
          <TabsList className="bg-[#111111] border border-[#1a1a1a]">
            <TabsTrigger value="instructions" className="data-[state=active]:bg-[#6366f1]">
              دستورالعمل‌ها
            </TabsTrigger>
            <TabsTrigger value="workflow" className="data-[state=active]:bg-[#6366f1]">
              فرآیند کاری
            </TabsTrigger>
            <TabsTrigger value="dependencies" className="data-[state=active]:bg-[#6366f1]">
              وابستگی‌ها
            </TabsTrigger>
          </TabsList>

          <TabsContent value="instructions">
            <Card className="bg-[#111111] border-[#1a1a1a]">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-lg text-white">دستورالعمل‌ها</CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCopy}
                  className="text-gray-400 hover:text-white"
                >
                  {copied ? (
                    <Check className="w-4 h-4 ml-2" />
                  ) : (
                    <Copy className="w-4 h-4 ml-2" />
                  )}
                  {copied ? 'کپی شد' : 'کپی'}
                </Button>
              </CardHeader>
              <CardContent>
                <pre className="bg-[#0a0a0a] p-4 rounded-lg overflow-x-auto text-sm text-gray-300 font-mono whitespace-pre-wrap">
                  {skill.instructions}
                </pre>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="workflow">
            <Card className="bg-[#111111] border-[#1a1a1a]">
              <CardHeader>
                <CardTitle className="text-lg text-white">فرآیند کاری</CardTitle>
              </CardHeader>
              <CardContent>
                {skill.workflow ? (
                  <pre className="bg-[#0a0a0a] p-4 rounded-lg overflow-x-auto text-sm text-gray-300 font-mono whitespace-pre-wrap">
                    {skill.workflow}
                  </pre>
                ) : (
                  <p className="text-gray-500 text-center py-8">فرآیند کاری تعریف نشده است</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="dependencies">
            <Card className="bg-[#111111] border-[#1a1a1a]">
              <CardHeader>
                <CardTitle className="text-lg text-white">وابستگی‌ها</CardTitle>
              </CardHeader>
              <CardContent>
                {skill.dependencies.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {skill.dependencies.map((dep) => (
                      <Badge key={dep} variant="secondary" className="bg-[#1a1a1a] text-gray-300">
                        {dep}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-8">وابستگی‌ای تعریف نشده است</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </motion.div>
    </div>
  );
}
