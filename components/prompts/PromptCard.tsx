"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { Star, Heart, GitFork } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface PromptCardProps {
  id: string;
  title: string;
  description: string;
  images?: string[];
  category: string;
  creator: {
    username: string;
    avatar?: string;
  };
  rating: number;
  likes: number;
  forks: number;
  index?: number;
  layout?: "grid" | "list" | "compact";
}

const categoryLabels: Record<string, string> = {
  programming: "برنامه‌نویسی",
  marketing: "بازاریابی",
  writing: "نوشتن",
  design: "طراحی",
  business: "کسب‌وکار",
  ai_agents: "عامل‌های هوش مصنوعی",
};

export default function PromptCard({
  id,
  title,
  description,
  images,
  category,
  creator,
  rating,
  likes,
  forks,
  index = 0,
  layout = "grid",
}: PromptCardProps) {
  const router = useRouter();
  const hasImages = images && images.length > 0;

  if (layout === "list") {
    return (
      <Link href={`/prompt/${id}`}>
        <Card className="bg-[#111111] border-[#1a1a1a] hover:border-[#6366f1]/50 transition-all cursor-pointer group overflow-hidden">
          <CardContent className="p-4 flex gap-4">
            {hasImages ? (
              <div className="w-32 h-24 sm:w-40 sm:h-28 rounded-lg overflow-hidden flex-shrink-0 relative">
                <img
                  src={images[0]}
                  alt={title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                {images.length > 1 && (
                  <div className="absolute top-1 left-1 px-1.5 py-0.5 bg-black/60 rounded text-white text-[10px]">
                    +{images.length - 1}
                  </div>
                )}
              </div>
            ) : (
              <div className="w-32 h-24 sm:w-40 sm:h-28 rounded-lg bg-gradient-to-br from-[#6366f1]/20 to-[#8b5cf6]/20 flex items-center justify-center flex-shrink-0">
                <span className="text-2xl font-bold text-[#6366f1]/50">AI</span>
              </div>
            )}
            <div className="flex-1 min-w-0 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <Badge variant="secondary" className="bg-[#6366f1]/10 text-[#6366f1] text-[10px] px-1.5 py-0">
                    {categoryLabels[category] || category}
                  </Badge>
                  <div className="flex items-center gap-1 text-yellow-500">
                    <Star className="w-3 h-3 fill-current" />
                    <span className="text-[11px]">{rating.toFixed(1)}</span>
                  </div>
                </div>
                <h3 className="text-sm sm:text-base font-bold text-white mb-1 group-hover:text-[#6366f1] transition-colors line-clamp-1">
                  {title}
                </h3>
                <p className="text-xs sm:text-sm text-gray-400 line-clamp-2 hidden sm:block">
                  {description}
                </p>
              </div>
              <div className="flex items-center justify-between mt-2">
                <div className="flex items-center gap-2">
                  <Avatar className="w-5 h-5">
                    <AvatarImage src={creator?.avatar} />
                    <AvatarFallback className="bg-[#6366f1] text-white text-[10px]">
                      {creator?.username[0].toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-xs text-gray-400">{creator?.username}</span>
                </div>
                <div className="flex items-center gap-3 text-[11px] text-gray-500">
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
            </div>
          </CardContent>
        </Card>
      </Link>
    );
  }

  if (layout === "compact") {
    return (
      <Link href={`/prompt/${id}`}>
        <Card className="bg-[#111111] border-[#1a1a1a] hover:border-[#6366f1]/50 transition-all cursor-pointer group overflow-hidden">
          {hasImages ? (
            <div className="h-32 sm:h-36 overflow-hidden relative">
              <img
                src={images[0]}
                alt={title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              {images.length > 1 && (
                <div className="absolute top-1.5 left-1.5 px-1.5 py-0.5 bg-black/60 rounded text-white text-[10px] backdrop-blur-sm">
                  +{images.length - 1}
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between">
                <Badge
                  variant="secondary"
                  className="bg-black/50 backdrop-blur-sm text-white border-0 text-[10px] px-1.5 py-0"
                >
                  {categoryLabels[category] || category}
                </Badge>
                <div className="flex items-center gap-1 text-yellow-400">
                  <Star className="w-3 h-3 fill-current" />
                  <span className="text-[11px] font-medium">
                    {rating.toFixed(1)}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-24 sm:h-28 bg-gradient-to-br from-[#6366f1]/20 via-[#8b5cf6]/10 to-[#6366f1]/5 flex items-center justify-center relative">
              <span className="text-3xl font-bold text-[#6366f1]/30">AI</span>
              <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between">
                <Badge
                  variant="secondary"
                  className="bg-black/40 backdrop-blur-sm text-white border-0 text-[10px] px-1.5 py-0"
                >
                  {categoryLabels[category] || category}
                </Badge>
                <div className="flex items-center gap-1 text-yellow-400">
                  <Star className="w-3 h-3 fill-current" />
                  <span className="text-[11px] font-medium">
                    {rating.toFixed(1)}
                  </span>
                </div>
              </div>
            </div>
          )}
          <CardContent className="p-3 sm:p-3.5">
            <h3 className="text-sm font-bold text-white mb-1 group-hover:text-[#6366f1] transition-colors line-clamp-1">
              {title}
            </h3>
            <p className="text-[11px] text-gray-400 mb-2.5 line-clamp-1">
              {description}
            </p>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Avatar className="w-4.5 h-4.5">
                  <AvatarImage src={creator?.avatar} />
                  <AvatarFallback className="bg-[#6366f1] text-white text-[8px]">
                    {creator?.username[0].toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <span className="text-[11px] text-gray-400">
                  {creator?.username}
                </span>
              </div>
              <div className="flex items-center gap-2 text-[10px] text-gray-500">
                <span className="flex items-center gap-0.5">
                  <Heart className="w-2.5 h-2.5" />
                  {likes}
                </span>
                <span className="flex items-center gap-0.5">
                  <GitFork className="w-2.5 h-2.5" />
                  {forks}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </Link>
    );
  }

  return (
    <Link href={`/prompt/${id}`}>
      <Card className="bg-[#111111] border-[#1a1a1a] h-full hover:border-[#6366f1]/50 transition-all cursor-pointer group overflow-hidden">
        {hasImages ? (
          <div className="h-44 overflow-hidden relative">
            <img
              src={images[0]}
              alt={title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            {images.length > 1 && (
              <div className="absolute top-2 left-2 px-2 py-1 bg-black/60 rounded-md text-white text-xs backdrop-blur-sm">
                +{images.length - 1}
              </div>
            )}
          </div>
        ) : (
          <div className="h-44 bg-gradient-to-br from-[#6366f1]/20 via-[#8b5cf6]/10 to-[#6366f1]/5 flex items-center justify-center">
            <span className="text-4xl font-bold text-[#6366f1]/30">AI</span>
          </div>
        )}
        <CardContent className="p-4 sm:p-5">
          <div className="flex items-start justify-between mb-3">
            <Badge
              variant="secondary"
              className="bg-[#6366f1]/10 text-[#6366f1] text-[10px] sm:text-xs">
              {categoryLabels[category] || category}
            </Badge>
            <div className="flex items-center gap-1 text-yellow-500">
              <Star className="w-3.5 h-3.5 fill-current" />
              <span className="text-xs sm:text-sm font-medium">{rating.toFixed(1)}</span>
            </div>
          </div>
          <h3 className="text-sm sm:text-base font-bold text-white mb-2 group-hover:text-[#6366f1] transition-colors line-clamp-1">
            {title}
          </h3>
          <p className="text-xs sm:text-sm text-gray-400 mb-4 line-clamp-2">
            {description}
          </p>
          <div className="flex items-center justify-between pt-3 border-t border-[#1a1a1a]">
            <div
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                router.push(`/profile/${creator.username}`);
              }}
              className="flex items-center gap-2 hover:opacity-80 transition-opacity cursor-pointer"
            >
              <Avatar className="w-6 h-6">
                <AvatarImage src={creator?.avatar} />
                <AvatarFallback className="bg-[#6366f1] text-white text-xs">
                  {creator?.username[0].toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <span className="text-xs sm:text-sm text-gray-400 hover:text-[#6366f1] transition-colors">
                {creator?.username}
              </span>
            </div>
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
  );
}
