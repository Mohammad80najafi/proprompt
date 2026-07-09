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
  Settings,
  LogOut,
  Pencil,
  UserPlus,
  Trash2,
  MessageSquare,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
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
  likesCount: number;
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
  const [activeTab, setActiveTab] = useState('prompts');
  const [bio, setBio] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [showFollowers, setShowFollowers] = useState(false);
  const [showFollowing, setShowFollowing] = useState(false);
  const [followerUsers, setFollowerUsers] = useState<{ _id: string; username: string; avatar: string; rank: string }[]>([]);
  const [followingUsers, setFollowingUsers] = useState<{ _id: string; username: string; avatar: string; rank: string }[]>([]);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [editUsername, setEditUsername] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editAvatar, setEditAvatar] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { username } = await params;
        const response = await fetch(`/api/users/${username}`);
        if (!response.ok) throw new Error('کاربر یافت نشد');
        const data = await response.json();
        setProfile(data.user);
        setPrompts(data.prompts || []);
        setBio(data.user.bio || '');
        setEditUsername(data.user.username || '');
        setEditEmail(data.user.email || '');
        setEditAvatar(data.user.avatar || '');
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

  const handleSaveProfile = async () => {
    if (!currentUser || !profile) return;
    setSaving(true);
    setSaveMessage('');
    try {
      const response = await fetch('/api/users/me', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bio, username: editUsername, email: editEmail, avatar: editAvatar }),
      });
      if (response.ok) {
        const data = await response.json();
        setProfile((prev) => prev ? { ...prev, ...data.user } : prev);
        setSaveMessage('تغییرات ذخیره شد');
      } else {
        const data = await response.json();
        setSaveMessage(data.error || 'خطا در ذخیره تغییرات');
      }
    } catch {
      setSaveMessage('خطا در ذخیره تغییرات');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.href = '/';
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      const response = await fetch('/api/users/me', { method: 'DELETE' });
      if (response.ok) {
        window.location.href = '/';
      }
    } catch {
      // ignore
    } finally {
      setDeleting(false);
    }
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setSaveMessage('حجم تصویر باید کمتر از ۵ مگابایت باشد');
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      setEditAvatar(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const fetchUsers = async (ids: string[]) => {
    if (ids.length === 0) return [];
    try {
      const response = await fetch(`/api/users/batch?ids=${ids.join(',')}`);
      if (response.ok) {
        const data = await response.json();
        return data.users;
      }
    } catch {
      // ignore
    }
    return [];
  };

  const handleShowFollowers = async () => {
    if (profile?.followers) {
      const users = await fetchUsers(profile.followers);
      setFollowerUsers(users);
    }
    setShowFollowers(true);
  };

  const handleShowFollowing = async () => {
    if (profile?.following) {
      const users = await fetchUsers(profile.following);
      setFollowingUsers(users);
    }
    setShowFollowing(true);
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
                  <button onClick={handleShowFollowers} className="text-gray-400 hover:text-white transition-colors">
                    <span className="font-bold text-white">{profile.followers.length}</span> دنبال‌کننده
                  </button>
                  <button onClick={handleShowFollowing} className="text-gray-400 hover:text-white transition-colors">
                    <span className="font-bold text-white">{profile.following.length}</span> دنبال شده
                  </button>
                  <span className="text-gray-400">
                    <span className="font-bold text-white">{prompts.length}</span> پرامپت
                  </span>
                </div>
              </div>

              {currentUser && currentUser.id !== profile._id && (
                <div className="flex items-center gap-2">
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
                  <Link href="/messages">
                    <Button variant="outline" className="border-[#333333] text-white">
                      <MessageSquare className="w-4 h-4 ml-2" />
                      پیام
                    </Button>
                  </Link>
                </div>
              )}

              {currentUser && currentUser.id === profile._id && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center text-gray-400 hover:text-white hover:bg-[#1a1a1a] cursor-pointer transition-colors">
                      <Settings className="w-5 h-5" />
                    </div>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56 bg-[#161616] border-[#2a2a2a] p-1.5 shadow-xl shadow-black/40">
                    <div className="px-2 py-1.5 mb-1">
                      <p className="text-xs text-gray-500 font-medium">حساب کاربری</p>
                    </div>
                    <DropdownMenuItem onClick={() => setShowEditProfile(true)} className="cursor-pointer gap-3 py-2.5 px-3 rounded-lg text-gray-300 hover:text-white hover:bg-[#222222] focus:bg-[#222222]">
                      <div className="w-8 h-8 rounded-lg bg-[#6366f1]/10 flex items-center justify-center">
                        <Pencil className="w-4 h-4 text-[#6366f1]" />
                      </div>
                      <span>ویرایش پروفایل</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-[#2a2a2a] my-1" />
                    <DropdownMenuItem onClick={handleLogout} className="cursor-pointer gap-3 py-2.5 px-3 rounded-lg text-gray-300 hover:text-white hover:bg-[#222222] focus:bg-[#222222]">
                      <div className="w-8 h-8 rounded-lg bg-red-500/10 flex items-center justify-center">
                        <LogOut className="w-4 h-4 text-red-400" />
                      </div>
                      <span>خروج از حساب</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-[#2a2a2a] my-1" />
                    <DropdownMenuItem onClick={() => setShowDeleteConfirm(true)} className="cursor-pointer gap-3 py-2.5 px-3 rounded-lg text-red-400 hover:text-red-300 hover:bg-red-500/10 focus:bg-red-500/10">
                      <div className="w-8 h-8 rounded-lg bg-red-500/10 flex items-center justify-center">
                        <Trash2 className="w-4 h-4 text-red-400" />
                      </div>
                      <span>حذف حساب کاربری</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </CardContent>
        </Card>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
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
                            {prompt.likesCount}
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

      {/* Edit Profile Modal */}
      <Dialog open={showEditProfile} onOpenChange={setShowEditProfile}>
        <DialogContent className="bg-[#111111] border-[#1a1a1a] max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#6366f1]/10 flex items-center justify-center">
                <Pencil className="w-4 h-4 text-[#6366f1]" />
              </div>
              ویرایش پروفایل
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-5 py-2">
            {/* Avatar */}
            <div className="flex flex-col items-center gap-3">
              <div className="relative group">
                <Avatar className="w-20 h-20 ring-4 ring-[#1a1a1a]">
                  <AvatarImage src={editAvatar} />
                  <AvatarFallback className="bg-gradient-to-br from-[#6366f1] to-[#8b5cf6] text-white text-2xl font-medium">
                    {editUsername[0]?.toUpperCase() || 'U'}
                  </AvatarFallback>
                </Avatar>
                <label className="absolute inset-0 rounded-full bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center cursor-pointer transition-opacity">
                  <Pencil className="w-5 h-5 text-white" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    className="hidden"
                  />
                </label>
              </div>
              <p className="text-xs text-gray-500">برای تغییر روی تصویر کلیک کنید</p>
            </div>

            {/* Username */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">نام کاربری</label>
              <input
                type="text"
                value={editUsername}
                onChange={(e) => setEditUsername(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#0a0a0a] border border-[#222222] text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-[#6366f1]/50 focus:border-[#6366f1] transition-all"
              />
            </div>

            {/* Email */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">ایمیل</label>
              <input
                type="email"
                value={editEmail}
                onChange={(e) => setEditEmail(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#0a0a0a] border border-[#222222] text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-[#6366f1]/50 focus:border-[#6366f1] transition-all"
              />
            </div>

            {/* Bio */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">بیوگرافی</label>
              <div className="relative">
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="درباره خودتان بنویسید..."
                  rows={3}
                  maxLength={200}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#0a0a0a] border border-[#222222] text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-[#6366f1]/50 focus:border-[#6366f1] transition-all resize-none"
                />
                <span className="absolute bottom-2.5 left-3 text-xs text-gray-600">{bio.length}/200</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <Button
                onClick={async () => {
                  await handleSaveProfile();
                  if (!saveMessage.includes('خطا')) {
                    setTimeout(() => setShowEditProfile(false), 1000);
                  }
                }}
                disabled={saving}
                className="bg-[#6366f1] hover:bg-[#5558e6] text-white px-6"
              >
                {saving ? 'در حال ذخیره...' : 'ذخیره تغییرات'}
              </Button>
              {saveMessage && (
                <span className={`text-sm flex items-center gap-1.5 ${saveMessage.includes('خطا') ? 'text-red-400' : 'text-green-400'}`}>
                  {saveMessage.includes('خطا') ? '!' : '✓'} {saveMessage}
                </span>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Account Confirmation */}
      <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <DialogContent className="bg-[#111111] border-[#1a1a1a] max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-red-500/10 flex items-center justify-center">
                <Trash2 className="w-4 h-4 text-red-400" />
              </div>
              حذف حساب کاربری
            </DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-gray-400 text-sm">
              آیا از حذف حساب کاربری خود اطمینان دارید؟ تمام اطلاعات شما از جمله پرامپت‌ها، مهارت‌ها و پیام‌ها حذف خواهند شد.
            </p>
            <p className="text-red-400 text-sm mt-2 font-medium">
              این عمل قابل بازگشت نیست.
            </p>
          </div>
          <div className="flex items-center gap-3 justify-end">
            <Button
              variant="outline"
              onClick={() => setShowDeleteConfirm(false)}
              className="border-[#333333] text-white"
            >
              انصراف
            </Button>
            <Button
              onClick={handleDeleteAccount}
              disabled={deleting}
              className="bg-red-500 hover:bg-red-600 text-white"
            >
              {deleting ? 'در حال حذف...' : 'حذف حساب'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Followers Sheet */}
      <Sheet open={showFollowers} onOpenChange={setShowFollowers}>
        <SheetContent side="right" className="bg-[#111111] border-[#1a1a1a] w-[340px] p-0">
          <div className="flex flex-col h-full">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#1a1a1a]">
              <SheetTitle className="text-white font-semibold">دنبال‌کنندگان</SheetTitle>
              <span className="text-xs text-gray-500 bg-[#1a1a1a] px-2.5 py-1 rounded-full">{profile.followers.length} نفر</span>
            </div>
            <div className="flex-1 overflow-y-auto p-3">
              {followerUsers.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16">
                  <div className="w-14 h-14 rounded-full bg-[#1a1a1a] flex items-center justify-center mb-4">
                    <Users className="w-6 h-6 text-gray-600" />
                  </div>
                  <p className="text-gray-500 text-sm">هنوز دنبال‌کننده‌ای وجود ندارد</p>
                </div>
              ) : (
                <div className="space-y-1">
                  {followerUsers.map((user) => (
                    <Link
                      key={user._id}
                      href={`/profile/${user.username}`}
                      onClick={() => setShowFollowers(false)}
                      className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-[#1a1a1a] transition-all"
                    >
                      <Avatar className="w-11 h-11 ring-2 ring-[#1a1a1a]">
                        <AvatarImage src={user.avatar} />
                        <AvatarFallback className="bg-gradient-to-br from-[#6366f1] to-[#8b5cf6] text-white text-sm font-medium">
                          {user.username[0].toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-medium text-sm truncate">{user.username}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* Following Sheet */}
      <Sheet open={showFollowing} onOpenChange={setShowFollowing}>
        <SheetContent side="right" className="bg-[#111111] border-[#1a1a1a] w-[340px] p-0">
          <div className="flex flex-col h-full">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#1a1a1a]">
              <SheetTitle className="text-white font-semibold">دنبال شده</SheetTitle>
              <span className="text-xs text-gray-500 bg-[#1a1a1a] px-2.5 py-1 rounded-full">{profile.following.length} نفر</span>
            </div>
            <div className="flex-1 overflow-y-auto p-3">
              {followingUsers.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16">
                  <div className="w-14 h-14 rounded-full bg-[#1a1a1a] flex items-center justify-center mb-4">
                    <UserPlus className="w-6 h-6 text-gray-600" />
                  </div>
                  <p className="text-gray-500 text-sm">هنوز کسی را دنبال نمی‌کنید</p>
                </div>
              ) : (
                <div className="space-y-1">
                  {followingUsers.map((user) => (
                    <Link
                      key={user._id}
                      href={`/profile/${user.username}`}
                      onClick={() => setShowFollowing(false)}
                      className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-[#1a1a1a] transition-all"
                    >
                      <Avatar className="w-11 h-11 ring-2 ring-[#1a1a1a]">
                        <AvatarImage src={user.avatar} />
                        <AvatarFallback className="bg-gradient-to-br from-[#6366f1] to-[#8b5cf6] text-white text-sm font-medium">
                          {user.username[0].toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-medium text-sm truncate">{user.username}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
