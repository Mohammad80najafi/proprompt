'use client';

import { useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';

const categories = [
  { value: 'programming', label: 'برنامه‌نویسی' },
  { value: 'marketing', label: 'بازاریابی' },
  { value: 'writing', label: 'نوشتن' },
  { value: 'design', label: 'طراحی' },
  { value: 'business', label: 'کسب‌وکار' },
  { value: 'ai_agents', label: 'عامل‌های هوش مصنوعی' },
];

export default function CreatePromptPage() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading: authLoading } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('');
  const [tags, setTags] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-gray-400">در حال بارگذاری...</div>
      </div>
    );
  }

  if (!user) {
    router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/prompts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description,
          content,
          category,
          tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'خطا در ایجاد پرامپت');
      }

      router.push(`/prompt/${data.prompt._id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطا در ایجاد پرامپت');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-[#6366f1]/10 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-[#6366f1]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">ایجاد پرامپت جدید</h1>
            <p className="text-sm text-gray-400">پرامپت خود را با جامعه به اشتراک بگذارید</p>
          </div>
        </div>

        <Card className="bg-[#111111] border-[#1a1a1a]">
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="p-3 rounded-md bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                  {error}
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="title" className="text-gray-300">
                  عنوان پرامپت
                </Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="مثال: توسعه‌دهنده ارشد React"
                  className="bg-[#1a1a1a] border-[#333333] text-white"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description" className="text-gray-300">
                  توضیحات
                </Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="توضیح کوتاهی درباره پرامپت خود بنویسید..."
                  className="bg-[#1a1a1a] border-[#333333] text-white min-h-[80px]"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="content" className="text-gray-300">
                  محتوای پرامپت
                </Label>
                <Textarea
                  id="content"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="پرامپت خود را اینجا بنویسید..."
                  className="bg-[#1a1a1a] border-[#333333] text-white min-h-[200px] font-mono text-sm"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="category" className="text-gray-300">
                    دسته‌بندی
                  </Label>
                  <select
                    id="category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full h-10 px-3 rounded-md bg-[#1a1a1a] border border-[#333333] text-white"
                    required
                  >
                    <option value="">انتخاب کنید</option>
                    {categories.map((cat) => (
                      <option key={cat.value} value={cat.value}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tags" className="text-gray-300">
                    برچسب‌ها (با کاما جدا کنید)
                  </Label>
                  <Input
                    id="tags"
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                    placeholder="react, next.js, typescript"
                    className="bg-[#1a1a1a] border-[#333333] text-white"
                    dir="ltr"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.back()}
                  className="border-[#333333] text-white hover:bg-[#1a1a1a]"
                >
                  انصراف
                </Button>
                <Button
                  type="submit"
                  className="bg-[#6366f1] hover:bg-[#5558e6] text-white"
                  disabled={loading}
                >
                  {loading ? 'در حال ایجاد...' : 'ایجاد پرامپت'}
                  <ArrowRight className="w-4 h-4 mr-2" />
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
