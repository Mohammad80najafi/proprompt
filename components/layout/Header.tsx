'use client';

import { useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { Search, Bell, Home, Compass, TrendingUp, Bookmark, Users, MessageSquare, Plus } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/AuthContext';

const navItems = [
  { href: '/', label: 'خانه', icon: Home },
  { href: '/explore', label: 'کاوش', icon: Compass },
  { href: '/trending', label: 'پرطرفدار', icon: TrendingUp },
  { href: '/saved', label: 'ذخیره شده', icon: Bookmark, protected: true },
  { href: '/following', label: 'دنبال شده‌ها', icon: Users, protected: true },
  { href: '/messages', label: 'پیام‌ها', icon: MessageSquare, protected: true },
];

export default function Header() {
  const [searchQuery, setSearchQuery] = useState('');
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useAuth();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/explore?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-[#0a0a0a]/80 backdrop-blur-xl border-b border-[#1a1a1a]">
      <div className="flex items-center justify-between h-full px-6">
        <div className="flex items-center gap-4">
          <Link href="/" className="flex items-center gap-3 mr-4">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#6366f1] to-[#8b5cf6] flex items-center justify-center">
              <span className="text-white font-bold text-sm">AI</span>
            </div>
            <span className="text-lg font-bold text-white hidden sm:block">هوش مصنوعی هاب</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              if (item.protected && !user) return null;
              const isActive = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                    isActive
                      ? 'bg-[#6366f1]/10 text-[#6366f1]'
                      : 'text-gray-400 hover:text-white hover:bg-[#1a1a1a]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-4 flex-1 max-w-xl mx-4">
          <form onSubmit={handleSearch} className="flex-1">
            <div className="relative">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <Input
                type="search"
                placeholder="جستجوی پرامپت، مهارت، کاربر..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pr-10 bg-[#111111] border-[#222222] text-white placeholder:text-gray-500"
              />
            </div>
          </form>
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <Link
                href="/create/prompt"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#6366f1] hover:bg-[#5558e6] text-white text-sm font-medium transition-colors"
              >
                <Plus className="w-4 h-4" />
                ایجاد
              </Link>
              <button className="relative inline-flex items-center justify-center h-10 w-10 rounded-lg text-gray-400 hover:text-white hover:bg-[#1a1a1a] transition-colors">
                <Bell className="w-5 h-5" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#6366f1] rounded-full" />
              </button>
              <Link
                href={`/profile/${user.username}`}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-[#1a1a1a] transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-[#6366f1] flex items-center justify-center text-white text-sm font-medium">
                  {user.username[0].toUpperCase()}
                </div>
                <span className="text-sm text-gray-300 hidden sm:block">{user.username}</span>
              </Link>
            </>
          ) : (
            <Link
              href="/register"
              className="inline-flex items-center px-5 py-2 rounded-lg bg-[#6366f1] hover:bg-[#5558e6] text-white text-sm font-medium transition-colors"
            >
              ثبت نام
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
