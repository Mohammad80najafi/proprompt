'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Star,
  GitFork,
  Heart,
  Bookmark,
  Share2,
  Clock,
  User as UserIcon,
  Copy,
  Check,
  ArrowLeft,
} from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/contexts/AuthContext';
import CommentsSection from '@/components/common/CommentsSection';

interface PromptData {
  _id: string;
  title: string;
  description: string;
  content: string;
  category: string;
  tags: string[];
  creatorId: {
    _id: string;
    username: string;
    avatar: string;
    rank: string;
  };
  currentVersion: number;
  likes: string[];
  saves: string[];
  forkCount: number;
  rating: number;
  createdAt: string;
}

interface Version {
  _id: string;
  versionNumber: number;
  content: string;
  changes: string;
  authorId: {
    username: string;
    avatar: string;
  };
  createdAt: string;
}

export default function PromptDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useAuth();
  const [prompt, setPrompt] = useState<PromptData | null>(null);
  const [versions, setVersions] = useState<Version[]>([]);
  const [loading, setLoading] = useState(true);
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchPrompt = async () => {
      try {
        const { id } = await params;
        const response = await fetch(`/api/prompts/${id}`);
        if (!response.ok) throw new Error('پرامپت یافت نشد');
        const data = await response.json();
        setPrompt(data.prompt);
        setVersions(data.versions);
        if (user) {
          setLiked(data.prompt.likes.includes(user.id));
          setSaved(data.prompt.saves.includes(user.id));
        }
      } catch {
        router.push('/explore');
      } finally {
        setLoading(false);
      }
    };

    fetchPrompt();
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
        body: JSON.stringify({ targetId: prompt?._id, targetType: 'prompt' }),
      });
      if (response.ok) {
        const data = await response.json();
        setLiked(data.liked);
        setPrompt((prev) => {
          if (!prev) return prev;
          const likes = data.liked
            ? [...prev.likes, user.id]
            : prev.likes.filter((id) => id !== user.id);
          return { ...prev, likes };
        });
      }
    } catch (error) {
      console.error('Like error:', error);
    }
  };

  const handleSave = async () => {
    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }
    try {
      const response = await fetch('/api/social/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ promptId: prompt?._id }),
      });
      if (response.ok) {
        const data = await response.json();
        setSaved(data.saved);
      }
    } catch (error) {
      console.error('Save error:', error);
    }
  };

  const handleFork = async () => {
    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }
    try {
      const response = await fetch(`/api/prompts/${prompt?._id}/fork`, {
        method: 'POST',
      });
      const data = await response.json();
      if (response.ok) {
        router.push(`/prompt/${data.forkedPromptId}`);
      } else {
        alert(data.error || 'خطا در فورک پرامپت');
      }
    } catch (error) {
      console.error('Fork error:', error);
    }
  };

  const handleCopy = () => {
    if (prompt) {
      navigator.clipboard.writeText(prompt.content);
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

  if (!prompt) return null;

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
              <Badge variant="secondary" className="bg-[#6366f1]/10 text-[#6366f1]">
                {prompt.category}
              </Badge>
              <span className="text-sm text-gray-500">
                نسخه {prompt.currentVersion}
              </span>
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">{prompt.title}</h1>
            <p className="text-gray-400">{prompt.description}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 mb-8">
          <Link href={`/profile/${prompt.creatorId.username}`} className="flex items-center gap-3 hover:opacity-80 transition-opacity">
            <Avatar className="w-10 h-10 cursor-pointer">
              <AvatarImage src={prompt.creatorId.avatar} />
              <AvatarFallback className="bg-[#6366f1] text-white">
                {prompt.creatorId.username[0].toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm font-medium text-white cursor-pointer hover:text-[#6366f1] transition-colors">{prompt.creatorId.username}</p>
              <p className="text-xs text-gray-500">{prompt.creatorId.rank}</p>
            </div>
          </Link>

          <Separator orientation="vertical" className="h-8 bg-[#333333]" />

          <div className="flex items-center gap-4 text-sm text-gray-400">
            <span className="flex items-center gap-1">
              <Star className="w-4 h-4 text-yellow-500" />
              {prompt.rating.toFixed(1)}
            </span>
            <span className="flex items-center gap-1">
              <Heart className={`w-4 h-4 ${liked ? 'fill-red-500 text-red-500' : ''}`} />
              {prompt.likes.length}
            </span>
            <span className="flex items-center gap-1">
              <GitFork className="w-4 h-4" />
              {prompt.forkCount}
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
          <Button
            variant={saved ? 'default' : 'outline'}
            onClick={handleSave}
            className={saved ? 'bg-[#6366f1] hover:bg-[#5558e6]' : 'border-[#333333] text-white'}
          >
            <Bookmark className={`w-4 h-4 ml-2 ${saved ? 'fill-current' : ''}`} />
            {saved ? 'ذخیره شده' : 'ذخیره'}
          </Button>
          <Button variant="outline" onClick={handleFork} className="border-[#333333] text-white">
            <GitFork className="w-4 h-4 ml-2" />
            فورک
          </Button>
          <Button variant="outline" className="border-[#333333] text-white">
            <Share2 className="w-4 h-4 ml-2" />
            اشتراک‌گذاری
          </Button>
        </div>

        <Tabs defaultValue="content" className="mb-8">
          <TabsList className="bg-[#111111] border border-[#1a1a1a]">
            <TabsTrigger value="content" className="data-[state=active]:bg-[#6366f1]">
              محتوا
            </TabsTrigger>
            <TabsTrigger value="versions" className="data-[state=active]:bg-[#6366f1]">
              تاریخچه نسخه‌ها
            </TabsTrigger>
          </TabsList>

          <TabsContent value="content">
            <Card className="bg-[#111111] border-[#1a1a1a]">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-lg text-white">محتوای پرامپت</CardTitle>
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
                  {prompt.content}
                </pre>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="versions">
            <Card className="bg-[#111111] border-[#1a1a1a]">
              <CardHeader>
                <CardTitle className="text-lg text-white">تاریخچه نسخه‌ها</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {versions.map((version) => (
                    <div
                      key={version._id}
                      className="p-4 rounded-lg bg-[#1a1a1a] border border-[#222222]"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <Badge variant="outline" className="border-[#6366f1] text-[#6366f1]">
                            نسخه {version.versionNumber}
                          </Badge>
                          <Link href={`/profile/${version.authorId.username}`} className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                            <Avatar className="w-6 h-6">
                              <AvatarImage src={version.authorId.avatar} />
                              <AvatarFallback className="bg-[#6366f1] text-white text-xs">
                                {version.authorId.username[0].toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <span className="text-sm text-gray-400 hover:text-[#6366f1] transition-colors cursor-pointer">
                              {version.authorId.username}
                            </span>
                          </Link>
                        </div>
                        <span className="text-xs text-gray-500 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(version.createdAt).toLocaleDateString('fa-IR')}
                        </span>
                      </div>
                      <p className="text-sm text-gray-400 mb-3">{version.changes}</p>
                      <pre className="bg-[#0a0a0a] p-3 rounded text-xs text-gray-300 font-mono overflow-x-auto max-h-40 overflow-y-auto">
                        {version.content}
                      </pre>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {prompt.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {prompt.tags.map((tag) => (
              <Badge key={tag} variant="secondary" className="bg-[#1a1a1a] text-gray-400">
                {tag}
              </Badge>
            ))}
          </div>
        )}

        <CommentsSection targetId={prompt._id} targetType="prompt" />
      </motion.div>
    </div>
  );
}
