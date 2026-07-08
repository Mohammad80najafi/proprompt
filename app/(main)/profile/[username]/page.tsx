'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Calendar,
  Users,
  UserCheck,
  Star,
  GitFork,
  Heart,
  Award,
  ExternalLink,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { useAuth } from '@/contexts/AuthContext';

interface UserProfile {
  _id: string;
  username: string;
  email: string;
  avatar: string;
  bio: string;
  rank: string;
  reputation: number;
  followers: string[];
  following: string[];
  createdAt: string;
}

interface UserPrompt {
  _id: string;
  title: string;
  description: string;
  images?: string[];
  category: string;
  likes: string[];
  forkCount: number;
  rating: number;
  createdAt: string;
}

const rankLabels: Record<string, string> = {
  beginner: 'مبتدی',
  explorer: 'کاوشگر',
  builder: 'سازنده',
  engineer: 'مهندس',
  architect: 'معمار',
  ai_master: 'استاد هوش مصنوعی',
};

const rankColors: Record<string, string> = {
  beginner: 'bg-gray-500',
  explorer: 'bg-blue-500',
  builder: 'bg-green-500',
  engineer: 'bg-purple-500',
  architect: 'bg-orange-500',
  ai_master: 'bg-red-500',
};

export default function ProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user: currentUser } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [prompts, setPrompts] = useState<UserPrompt[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { username } = await params;
        const response = await fetch(`/api/users/${username}`);
        if (!response.ok) throw new Error('کاربر یافت نشد');
        const data = await response.json();
        setProfile(data.user);
        setPrompts(data.prompts || []);
        if (currentUser) {
          setIsFollowing(data.user.followers.includes(currentUser.id));
        }
      } catch {
        router.push('/');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [params, currentUser, router]);

  const handleFollow = async () => {
    if (!currentUser) {
      router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }
    try {
      const response = await fetch('/api/social/follow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ followingId: profile?._id }),
      });
      if (response.ok) {
        const data = await response.json();
        setIsFollowing(data.following);
      }
    } catch (error) {
      console.error('Follow error:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-gray-400">در حال بارگذاری...</div>
      </div>
    );
  }

  if (!profile) return null;

  return (
    <div className="max-w-4xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Card className="bg-[#111111] border-[#1a1a1a] mb-6">
          <CardContent className="p-8">
            <div className="flex flex-col md:flex-row items-start gap-6">
              <Avatar className="w-24 h-24">
                <AvatarImage src={profile.avatar} />
                <AvatarFallback className="bg-[#6366f1] text-white text-3xl">
                  {profile.username[0].toUpperCase()}
                </AvatarFallback>
              </Avatar>

              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-2xl font-bold text-white">{profile.username}</h1>
                  <Badge className={`${rankColors[profile.rank]} text-white`}>
                    <Award className="w-3 h-3 ml-1" />
                    {rankLabels[profile.rank]}
                  </Badge>
                </div>

                {profile.bio && (
                  <p className="text-gray-400 mb-4">{profile.bio}</p>
                )}

                <div className="flex items-center gap-6 text-sm text-gray-400 mb-4">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    عضو از {new Date(profile.createdAt).toLocaleDateString('fa-IR')}
                  </span>
                  <span className="flex items-center gap-1">
                    <Star className="w-4 h-4 text-yellow-500" />
                    {profile.reputation} امتیاز
                  </span>
                </div>

                <div className="flex items-center gap-6 text-sm">
                  <button className="text-gray-400 hover:text-white transition-colors">
                    <span className="font-bold text-white">{profile.followers.length}</span> دنبال‌کننده
                  </button>
                  <button className="text-gray-400 hover:text-white transition-colors">
                    <span className="font-bold text-white">{profile.following.length}</span> دنبال شده
                  </button>
                  <span className="text-gray-400">
                    <span className="font-bold text-white">{prompts.length}</span> پرامپت
                  </span>
                </div>
              </div>

              {currentUser && currentUser.id !== profile._id && (
                <Button
                  variant={isFollowing ? 'outline' : 'default'}
                  onClick={handleFollow}
                  className={
                    isFollowing
                      ? 'border-[#333333] text-white'
                      : 'bg-[#6366f1] hover:bg-[#5558e6] text-white'
                  }
                >
                  {isFollowing ? (
                    <>
                      <UserCheck className="w-4 h-4 ml-2" />
                      دنبال شده
                    </>
                  ) : (
                    'دنبال کردن'
                  )}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="prompts">
          <TabsList className="bg-[#111111] border border-[#1a1a1a] mb-6">
            <TabsTrigger value="prompts" className="data-[state=active]:bg-[#6366f1]">
              پرامپت‌ها
            </TabsTrigger>
            <TabsTrigger value="skills" className="data-[state=active]:bg-[#6366f1]">
              مهارت‌ها
            </TabsTrigger>
          </TabsList>

          <TabsContent value="prompts">
            {prompts.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-gray-400">هنوز پرامپتی ایجاد نشده است</p>
              </div>
            ) : (
              <div className="space-y-4">
                {prompts.map((prompt) => (
                  <Link key={prompt._id} href={`/prompt/${prompt._id}`}>
                    <Card className="bg-[#111111] border-[#1a1a1a] hover:border-[#6366f1]/50 transition-colors cursor-pointer mb-4 overflow-hidden">
                      {prompt.images && prompt.images.length > 0 && (
                        <div className="h-40 overflow-hidden">
                          <img
                            src={prompt.images[0]}
                            alt={prompt.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <CardContent className="p-4 sm:p-6">
                        <div className="flex items-center justify-between mb-3">
                          <Badge variant="secondary" className="bg-[#6366f1]/10 text-[#6366f1]">
                            {prompt.category}
                          </Badge>
                          <div className="flex items-center gap-1 text-yellow-500">
                            <Star className="w-4 h-4 fill-current" />
                            <span className="text-sm">{prompt.rating.toFixed(1)}</span>
                          </div>
                        </div>
                        <h3 className="text-lg font-bold text-white mb-2">{prompt.title}</h3>
                        <p className="text-sm text-gray-400 mb-3">{prompt.description}</p>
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
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="skills">
            <div className="text-center py-16">
              <p className="text-gray-400">هنوز مهارتی ایجاد نشده است</p>
            </div>
          </TabsContent>
        </Tabs>
      </motion.div>
    </div>
  );
}
