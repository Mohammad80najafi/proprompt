'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Home,
  Compass,
  TrendingUp,
  Bookmark,
  Users,
  MessageSquare,
  User,
  Plus,
  LogOut,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';

const navItems = [
  { href: '/', label: 'خانه', icon: Home },
  { href: '/explore', label: 'کاوش', icon: Compass },
  { href: '/trending', label: 'پرطرفدار', icon: TrendingUp },
  { href: '/saved', label: 'ذخیره شده', icon: Bookmark, protected: true },
  { href: '/following', label: 'دنبال شده‌ها', icon: Users, protected: true },
  { href: '/messages', label: 'پیام‌ها', icon: MessageSquare, protected: true },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { user, logout, loading } = useAuth();

  return (
    <aside className="fixed right-0 top-0 h-screen w-64 bg-[#0d0d0d] border-l border-[#1a1a1a] flex flex-col z-40">
      <div className="p-6">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#6366f1] to-[#8b5cf6] flex items-center justify-center">
            <span className="text-white font-bold text-lg">AI</span>
          </div>
          <span className="text-xl font-bold text-white">هوش مصنوعی هاب</span>
        </Link>
      </div>

      <nav className="flex-1 px-3 space-y-1">
        {navItems.map((item) => {
          if (item.protected && !user) return null;
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link key={item.href} href={item.href}>
              <motion.div
                whileHover={{ x: -2 }}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-[#6366f1]/10 text-[#6366f1]'
                    : 'text-gray-400 hover:text-white hover:bg-[#1a1a1a]'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </motion.div>
            </Link>
          );
        })}

        {user && (
          <>
            <Link href={`/profile/${user.username}`}>
              <motion.div
                whileHover={{ x: -2 }}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  pathname.startsWith('/profile')
                    ? 'bg-[#6366f1]/10 text-[#6366f1]'
                    : 'text-gray-400 hover:text-white hover:bg-[#1a1a1a]'
                }`}
              >
                <User className="w-5 h-5" />
                <span className="font-medium">پروفایل</span>
              </motion.div>
            </Link>
          </>
        )}
      </nav>

      <div className="p-3 space-y-3">
        {user ? (
          <>
            <Link href="/create/prompt">
              <Button className="w-full bg-[#6366f1] hover:bg-[#5558e6] text-white">
                <Plus className="w-4 h-4 ml-2" />
                ایجاد پرامپت
              </Button>
            </Link>

            <Separator className="bg-[#1a1a1a]" />

            <div className="flex items-center gap-3 px-3 py-2">
              <Avatar className="w-10 h-10">
                <AvatarImage src={user.avatar} />
                <AvatarFallback className="bg-[#6366f1] text-white">
                  {user.username[0].toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">{user.username}</p>
                <p className="text-xs text-gray-500 truncate">{user.email}</p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={logout}
                className="text-gray-400 hover:text-white"
              >
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </>
        ) : (
          <div className="space-y-2">
            <Link href="/login">
              <Button variant="outline" className="w-full border-[#333333] text-white hover:bg-[#1a1a1a]">
                ورود
              </Button>
            </Link>
            <Link href="/register">
              <Button className="w-full bg-[#6366f1] hover:bg-[#5558e6] text-white">
                ثبت نام
              </Button>
            </Link>
          </div>
        )}
      </div>
    </aside>
  );
}
