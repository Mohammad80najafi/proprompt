'use client';

import { useEffect, useState, useRef } from 'react';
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
  Pencil,
  ImagePlus,
  X,
  MessageSquare,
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
import ForkModal from '@/components/prompts/ForkModal';

interface PromptData {
  _id: string;
  title: string;
  description: string;
  content: string;
  images: string[];
  category: string;
  tags: string[];
  creatorId: {
    _id: string;
    username: string;
    avatar: string;
    rank: string;
  };
  currentVersion: string;
  likes: string[];
  likesCount: number;
  saves: string[];
  forkCount: number;
  rating: number;
  createdAt: string;
}

interface Version {
  _id: string;
  versionNumber: string;
  content: string;
  changes: string;
  authorId: {
    username: string;
    avatar: string;
  } | null;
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
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editImages, setEditImages] = useState<string[]>([]);
  const [editChanges, setEditChanges] = useState('');
  const [editVersionType, setEditVersionType] = useState<'major' | 'minor' | 'patch'>('patch');
  const [saving, setSaving] = useState(false);
  const editFileInputRef = useRef<HTMLInputElement>(null);
  const [forkModalOpen, setForkModalOpen] = useState(false);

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
          const likesCount = data.liked ? prev.likesCount + 1 : prev.likesCount - 1;
          return { ...prev, likes, likesCount };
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

  const handleFork = () => {
    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }
    setForkModalOpen(true);
  };

  const handleSubmitChangeRequest = async (data: {
    newTitle: string;
    newDescription: string;
    newContent: string;
  }) => {
    if (!prompt) throw new Error('پرامپت یافت نشد');

    const response = await fetch(`/api/prompts/${prompt._id}/change-requests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.error || 'خطا در ارسال درخواست تغییرات');
    }

    alert('درخواست تغییرات شما با موفقیت ارسال شد');
  };

  const handleCopy = () => {
    if (prompt) {
      navigator.clipboard.writeText(prompt.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const startEditing = () => {
    if (prompt) {
      setEditTitle(prompt.title);
      setEditDescription(prompt.description);
      setEditContent(prompt.content);
      setEditImages(prompt.images || []);
      setEditChanges('');
      setEditing(true);
    }
  };

  const handleUpdate = async () => {
    if (!prompt) return;
    setSaving(true);
    try {
      const versionStr = String(prompt.currentVersion);
      const parts = versionStr.split('.').map(Number);
      const [major, minor, patch] = parts.length === 3 ? parts : [0, 0, 0];
      let nextVersion = versionStr;
      if (editVersionType === 'major') nextVersion = `${major + 1}.0.0`;
      else if (editVersionType === 'minor') nextVersion = `${major}.${minor + 1}.0`;
      else nextVersion = `${major}.${minor}.${patch + 1}`;

      const response = await fetch(`/api/prompts/${prompt._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: editTitle,
          description: editDescription,
          content: editContent,
          images: editImages,
          changes: editChanges || `آپدیت به نسخه ${nextVersion}`,
          versionType: editVersionType,
        }),
      });
      if (response.ok) {
        const data = await response.json();
        setPrompt(data.prompt);
        setEditing(false);
        // Refresh versions
        const versionsResponse = await fetch(`/api/prompts/${prompt._id}`);
        if (versionsResponse.ok) {
          const versionsData = await versionsResponse.json();
          setVersions(versionsData.versions);
        }
      } else {
        const data = await response.json();
        alert(data.error || 'خطا در بروزرسانی پرامپت');
      }
    } catch {
      alert('خطا در بروزرسانی پرامپت');
    } finally {
      setSaving(false);
    }
  };

  const MAX_IMAGES = 5;
  const MAX_SIZE_MB = 5;

  const handleEditImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const remainingSlots = MAX_IMAGES - editImages.length;
    if (remainingSlots <= 0) {
      alert(`حداکثر ${MAX_IMAGES} تصویر می‌توانید آپلود کنید`);
      return;
    }

    const filesToProcess = Array.from(files).slice(0, remainingSlots);

    filesToProcess.forEach((file) => {
      if (file.size > MAX_SIZE_MB * 1024 * 1024) {
        alert(`حجم تصویر ${file.name} نباید بیشتر از ${MAX_SIZE_MB} مگابایت باشد`);
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setEditImages((prev) => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });

    if (editFileInputRef.current) {
      editFileInputRef.current.value = "";
    }
  };

  const removeEditImage = (index: number) => {
    setEditImages((prev) => prev.filter((_, i) => i !== index));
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

        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Badge variant="secondary" className="bg-[#6366f1]/10 text-[#6366f1]">
                {prompt.category}
              </Badge>
              <span className="text-sm text-gray-500">
                نسخه {prompt.currentVersion}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">{prompt.title}</h1>
            <p className="text-gray-400">{prompt.description}</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-8">
          {prompt.creatorId && (
            <Link href={`/profile/${prompt.creatorId.username}`} className="flex items-center gap-3 hover:opacity-80 transition-opacity">
              <Avatar className="w-10 h-10 cursor-pointer">
                <AvatarImage src={prompt.creatorId.avatar} />
                <AvatarFallback className="bg-[#6366f1] text-white">
                  {prompt.creatorId.username?.[0]?.toUpperCase() || '?'}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="text-sm font-medium text-white cursor-pointer hover:text-[#6366f1] transition-colors">{prompt.creatorId.username}</p>
                <p className="text-xs text-gray-500">{prompt.creatorId.rank}</p>
              </div>
            </Link>
          )}

          <Separator orientation="vertical" className="h-8 bg-[#333333] hidden sm:block" />

          <div className="flex items-center gap-4 text-sm text-gray-400">
            <span className="flex items-center gap-1">
              <Star className="w-4 h-4 text-yellow-500" />
              {prompt.rating.toFixed(1)}
            </span>
            <span className="flex items-center gap-1">
              <Heart className={`w-4 h-4 ${liked ? 'fill-red-500 text-red-500' : ''}`} />
              {prompt.likesCount}
            </span>
            <span className="flex items-center gap-1">
              <GitFork className="w-4 h-4" />
              {prompt.forkCount}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-8">
          <Button
            variant={liked ? 'default' : 'outline'}
            onClick={handleLike}
            className={`flex-1 sm:flex-none ${liked ? 'bg-red-500 hover:bg-red-600' : 'border-[#333333] text-white'}`}
          >
            <Heart className={`w-4 h-4 ml-2 ${liked ? 'fill-current' : ''}`} />
            {liked ? 'لایک شده' : 'لایک'}
          </Button>
          <Button
            variant={saved ? 'default' : 'outline'}
            onClick={handleSave}
            className={`flex-1 sm:flex-none ${saved ? 'bg-[#6366f1] hover:bg-[#5558e6]' : 'border-[#333333] text-white'}`}
          >
            <Bookmark className={`w-4 h-4 ml-2 ${saved ? 'fill-current' : ''}`} />
            {saved ? 'ذخیره شده' : 'ذخیره'}
          </Button>
          <Button variant="outline" onClick={handleFork} className="flex-1 sm:flex-none border-[#333333] text-white">
            <GitFork className="w-4 h-4 ml-2" />
            فورک
          </Button>
          <Button variant="outline" className="flex-1 sm:flex-none border-[#333333] text-white">
            <Share2 className="w-4 h-4 ml-2" />
            <span className="hidden sm:inline">اشتراک‌گذاری</span>
            <span className="sm:hidden">اشتراک</span>
          </Button>
          {user && prompt.creatorId && user.id !== prompt.creatorId._id && (
            <Link href="/messages">
              <Button variant="outline" className="flex-1 sm:flex-none border-[#333333] text-white">
                <MessageSquare className="w-4 h-4 ml-2" />
                <span className="hidden sm:inline">پیام</span>
                <span className="sm:hidden">چت</span>
              </Button>
            </Link>
          )}
          {user && prompt.creatorId && user.id === prompt.creatorId._id && (
            <Button
              variant="outline"
              onClick={startEditing}
              className="flex-1 sm:flex-none border-[#333333] text-white"
            >
              <Pencil className="w-4 h-4 ml-2" />
              ویرایش
            </Button>
          )}
        </div>

        {prompt.images && prompt.images.length > 0 && (
          <div className="mb-8">
            {prompt.images.length === 1 ? (
              <img
                src={prompt.images[0]}
                alt={prompt.title}
                className="w-full h-64 sm:h-80 object-cover rounded-xl border border-[#1a1a1a]"
              />
            ) : (
              <div className="grid grid-cols-2 gap-2 rounded-xl overflow-hidden border border-[#1a1a1a]">
                {prompt.images.map((img, index) => (
                  <div
                    key={index}
                    className={`relative ${index === 0 ? 'col-span-2' : ''}`}
                  >
                    <img
                      src={img}
                      alt={`${prompt.title} - تصویر ${index + 1}`}
                      className={`w-full object-cover ${index === 0 ? 'h-48 sm:h-64' : 'h-32 sm:h-40'}`}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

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
              <CardHeader className="flex flex-row items-center justify-between p-4 sm:p-6">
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
                  <span className="hidden sm:inline">{copied ? 'کپی شد' : 'کپی'}</span>
                </Button>
              </CardHeader>
              <CardContent className="p-4 sm:p-6">
                <pre className="bg-[#0a0a0a] p-3 sm:p-4 rounded-lg overflow-x-auto text-sm text-gray-300 font-mono whitespace-pre-wrap">
                  {prompt.content}
                </pre>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="versions">
            <Card className="bg-[#111111] border-[#1a1a1a]">
              <CardHeader className="p-4 sm:p-6">
                <CardTitle className="text-lg text-white">تاریخچه نسخه‌ها</CardTitle>
              </CardHeader>
              <CardContent className="p-4 sm:p-6">
                <div className="space-y-4">
                  {versions.map((version) => (
                    <div
                      key={version._id}
                      className="p-3 sm:p-4 rounded-lg bg-[#1a1a1a] border border-[#222222]"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-2">
                        <div className="flex items-center gap-3">
                          <Badge variant="outline" className="border-[#6366f1] text-[#6366f1]">
                            نسخه {version.versionNumber}
                          </Badge>
                          {version.authorId ? (
                            <Link href={`/profile/${version.authorId.username}`} className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                              <Avatar className="w-6 h-6">
                                <AvatarImage src={version.authorId.avatar} />
                                <AvatarFallback className="bg-[#6366f1] text-white text-xs">
                                  {version.authorId.username?.[0]?.toUpperCase() || '?'}
                                </AvatarFallback>
                              </Avatar>
                              <span className="text-sm text-gray-400 hover:text-[#6366f1] transition-colors cursor-pointer">
                                {version.authorId.username}
                              </span>
                            </Link>
                          ) : (
                            <span className="text-sm text-gray-500">ناشناس</span>
                          )}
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

      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 bg-black/80 flex items-end sm:items-center justify-center z-50 p-0 sm:p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="bg-[#111111] border border-[#1a1a1a] rounded-t-2xl sm:rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="p-4 sm:p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white">ویرایش پرامپت</h2>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setEditing(false)}
                  className="text-gray-400 hover:text-white"
                >
                  ✕
                </Button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">عنوان</label>
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-[#0a0a0a] border border-[#222222] text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-[#6366f1]/50 focus:border-[#6366f1] transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">توضیحات</label>
                  <textarea
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    rows={2}
                    className="w-full px-4 py-3 rounded-xl bg-[#0a0a0a] border border-[#222222] text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-[#6366f1]/50 focus:border-[#6366f1] transition-all resize-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    تصاویر ({editImages.length}/{MAX_IMAGES})
                  </label>
                  {editImages.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-3">
                      {editImages.map((img, index) => (
                        <div key={index} className="relative group">
                          <img
                            src={img}
                            alt={`تصویر ${index + 1}`}
                            className="w-full h-24 object-cover rounded-xl border border-[#333333]"
                          />
                          <button
                            type="button"
                            onClick={() => removeEditImage(index)}
                            className="absolute top-1 left-1 p-1 bg-black/60 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <X className="w-3 h-3" />
                          </button>
                          {index === 0 && (
                            <span className="absolute bottom-1 right-1 px-1.5 py-0.5 bg-[#6366f1] text-white text-[10px] rounded">
                              اصلی
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                  {editImages.length < MAX_IMAGES && (
                    <div
                      onClick={() => editFileInputRef.current?.click()}
                      className="flex flex-col items-center justify-center h-24 border-2 border-dashed border-[#333333] rounded-xl cursor-pointer hover:border-[#6366f1]/50 transition-colors"
                    >
                      <ImagePlus className="w-6 h-6 text-gray-500 mb-1" />
                      <span className="text-sm text-gray-500">انتخاب تصاویر</span>
                    </div>
                  )}
                  <input
                    ref={editFileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleEditImageUpload}
                    className="hidden"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">محتوا</label>
                  <textarea
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    rows={10}
                    className="w-full px-4 py-3 rounded-xl bg-[#0a0a0a] border border-[#222222] text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-[#6366f1]/50 focus:border-[#6366f1] transition-all resize-none font-mono text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">نوع نسخه</label>
                  <div className="grid grid-cols-3 gap-2 sm:gap-3">
                    {(['patch', 'minor', 'major'] as const).map((type) => {
                      const versionStr = String(prompt?.currentVersion || '0.0.0');
                      const parts = versionStr.split('.').map(Number);
                      const [maj, min, pat] = parts.length === 3 ? parts : [0, 0, 0];
                      let preview = versionStr;
                      if (type === 'major') preview = `${maj + 1}.0.0`;
                      else if (type === 'minor') preview = `${maj}.${min + 1}.0`;
                      else preview = `${maj}.${min}.${pat + 1}`;

                      return (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setEditVersionType(type)}
                          className={`flex-1 px-4 py-3 rounded-xl border transition-all ${
                            editVersionType === type
                              ? 'bg-[#6366f1]/20 border-[#6366f1] text-[#6366f1]'
                              : 'bg-[#0a0a0a] border-[#222222] text-gray-400 hover:border-[#444]'
                          }`}
                        >
                          <div className="text-sm font-medium">
                            {type === 'major' ? 'اصلی' : type === 'minor' ? 'فرعی' : 'پچ'}
                          </div>
                          <div className="text-xs mt-1 opacity-70 font-mono">{preview}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">توضیحات تغییرات نسخه</label>
                  <input
                    type="text"
                    value={editChanges}
                    onChange={(e) => setEditChanges(e.target.value)}
                    placeholder="توضیحات تغییرات را وارد کنید..."
                    className="w-full px-4 py-3 rounded-xl bg-[#0a0a0a] border border-[#222222] text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-[#6366f1]/50 focus:border-[#6366f1] transition-all"
                  />
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-4">
                  <Button
                    onClick={handleUpdate}
                    disabled={saving}
                    className="bg-[#6366f1] hover:bg-[#5558e6] text-white"
                  >
                    {saving ? 'در حال ذخیره...' : 'ذخیره و ایجاد نسخه جدید'}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setEditing(false)}
                    className="border-[#333333] text-white"
                  >
                    انصراف
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Fork Modal */}
      {prompt && (
        <ForkModal
          isOpen={forkModalOpen}
          onClose={() => setForkModalOpen(false)}
          prompt={prompt}
          onSubmit={handleSubmitChangeRequest}
        />
      )}
    </div>
  );
}
