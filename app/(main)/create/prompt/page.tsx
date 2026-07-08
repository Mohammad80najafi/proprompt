"use client";

import { useState, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, ImagePlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";

const categories = [
  { value: "programming", label: "برنامه‌نویسی" },
  { value: "marketing", label: "بازاریابی" },
  { value: "writing", label: "نوشتن" },
  { value: "design", label: "طراحی" },
  { value: "business", label: "کسب‌وکار" },
  { value: "ai_agents", label: "عامل‌های هوش مصنوعی" },
];

const MAX_IMAGES = 5;
const MAX_SIZE_MB = 5;

export default function CreatePromptPage() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading: authLoading } = useAuth();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [content, setContent] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [category, setCategory] = useState("");
  const [tags, setTags] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const remainingSlots = MAX_IMAGES - images.length;
    if (remainingSlots <= 0) {
      setError(`حداکثر ${MAX_IMAGES} تصویر می‌توانید آپلود کنید`);
      return;
    }

    const filesToProcess = Array.from(files).slice(0, remainingSlots);

    filesToProcess.forEach((file) => {
      if (file.size > MAX_SIZE_MB * 1024 * 1024) {
        setError(`حجم تصویر ${file.name} نباید بیشتر از ${MAX_SIZE_MB} مگابایت باشد`);
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setImages((prev) => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/prompts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          content,
          images,
          category,
          tags: tags
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "خطا در ایجاد پرامپت");
      }

      router.push(`/prompt/${data.prompt._id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در ایجاد پرامپت");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}>
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-[#6366f1]/10 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-[#6366f1]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">ایجاد پرامپت جدید</h1>
            <p className="text-sm text-gray-400">
              پرامپت خود را با جامعه به اشتراک بگذارید
            </p>
          </div>
        </div>

        <Card className="bg-[#111111] border-[#1a1a1a]">
          <CardContent className="p-4 sm:p-6">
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
                <Label className="text-gray-300">
                  تصاویر ({images.length}/{MAX_IMAGES})
                </Label>
                {images.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-3">
                    {images.map((img, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={img}
                          alt={`تصویر ${index + 1}`}
                          className="w-full h-24 object-cover rounded-xl border border-[#333333]"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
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
                {images.length < MAX_IMAGES && (
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="flex flex-col items-center justify-center h-24 border-2 border-dashed border-[#333333] rounded-xl cursor-pointer hover:border-[#6366f1]/50 transition-colors"
                  >
                    <ImagePlus className="w-6 h-6 text-gray-500 mb-1" />
                    <span className="text-sm text-gray-500">کلیک کنید برای انتخاب تصاویر</span>
                    <span className="text-xs text-gray-600 mt-1">حداکثر {MAX_IMAGES} تصویر، هرکدام {MAX_SIZE_MB} مگابایت</span>
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageUpload}
                  className="hidden"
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="category" className="text-gray-300">
                    دسته‌بندی
                  </Label>
                  <select
                    id="category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full h-10 px-3 rounded-md bg-[#1a1a1a] border border-[#333333] text-white"
                    required>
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
                    برچسب‌ها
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

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.back()}
                  className="border-[#333333] text-white hover:bg-[#1a1a1a]">
                  انصراف
                </Button>
                <Button
                  type="submit"
                  className="bg-[#6366f1] hover:bg-[#5558e6] text-white"
                  disabled={loading}>
                  {loading ? "در حال ایجاد..." : "ایجاد پرامپت"}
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
