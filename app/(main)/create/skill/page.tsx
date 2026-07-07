'use client';

import { useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowRight, Cpu, Plus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';

export default function CreateSkillPage() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading: authLoading } = useAuth();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [instructions, setInstructions] = useState('');
  const [workflow, setWorkflow] = useState('');
  const [dependency, setDependency] = useState('');
  const [dependencies, setDependencies] = useState<string[]>([]);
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

  const addDependency = () => {
    if (dependency.trim() && !dependencies.includes(dependency.trim())) {
      setDependencies([...dependencies, dependency.trim()]);
      setDependency('');
    }
  };

  const removeDependency = (dep: string) => {
    setDependencies(dependencies.filter((d) => d !== dep));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/skills', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          description,
          instructions,
          workflow,
          dependencies,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'خطا در ایجاد مهارت');
      }

      router.push(`/skill/${data.skill._id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطا در ایجاد مهارت');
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
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
            <Cpu className="w-5 h-5 text-purple-500" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">ایجاد مهارت جدید</h1>
            <p className="text-sm text-gray-400">مهارت پیشرفته خود را با جامعه به اشتراک بگذارید</p>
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
                <Label htmlFor="name" className="text-gray-300">
                  نام مهارت
                </Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="مثال: توسعه‌دهنده فول‌استک"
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
                  placeholder="توضیح کوتاهی درباره مهارت خود بنویسید..."
                  className="bg-[#1a1a1a] border-[#333333] text-white min-h-[80px]"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="instructions" className="text-gray-300">
                  دستورالعمل‌ها
                </Label>
                <Textarea
                  id="instructions"
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="دستورالعمل‌های دقیق این مهارت را بنویسید..."
                  className="bg-[#1a1a1a] border-[#333333] text-white min-h-[200px] font-mono text-sm"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="workflow" className="text-gray-300">
                  فرآیند کاری (اختیاری)
                </Label>
                <Textarea
                  id="workflow"
                  value={workflow}
                  onChange={(e) => setWorkflow(e.target.value)}
                  placeholder="مراحل انجام کار را توضیح دهید..."
                  className="bg-[#1a1a1a] border-[#333333] text-white min-h-[120px]"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-gray-300">وابستگی‌ها</Label>
                <div className="flex gap-2">
                  <Input
                    value={dependency}
                    onChange={(e) => setDependency(e.target.value)}
                    placeholder="نام وابستگی"
                    className="bg-[#1a1a1a] border-[#333333] text-white"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addDependency();
                      }
                    }}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={addDependency}
                    className="border-[#333333] text-white"
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                {dependencies.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {dependencies.map((dep) => (
                      <Badge
                        key={dep}
                        variant="secondary"
                        className="bg-[#1a1a1a] text-gray-300"
                      >
                        {dep}
                        <button
                          type="button"
                          onClick={() => removeDependency(dep)}
                          className="mr-2 hover:text-red-500"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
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
                  {loading ? 'در حال ایجاد...' : 'ایجاد مهارت'}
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
