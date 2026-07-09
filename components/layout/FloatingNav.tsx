"use client";

import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu,
  X,
  Home,
  Compass,
  Bookmark,
  Users,
  MessageSquare,
  Plus,
  Search,
  User,
  LogOut,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { useNotifications } from "@/hooks/useNotifications";

const navItems = [
  { href: "/", label: "خانه", icon: Home },
  { href: "/explore", label: "کاوش", icon: Compass },
  { href: "/saved", label: "ذخیره شده", icon: Bookmark, protected: true },
  { href: "/following", label: "دنبال شده‌ها", icon: Users, protected: true },
  { href: "/messages", label: "پیام‌ها", icon: MessageSquare, protected: true },
];

export default function FloatingNav() {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { totalCount, uniqueUsersCount } = useNotifications();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/explore?q=${encodeURIComponent(searchQuery.trim())}`);
      setIsOpen(false);
    }
  };

  const handleNavClick = () => {
    setIsOpen(false);
  };

  return (
    <>
      {/* Backdrop */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[90]"
          />
        )}
      </AnimatePresence>

      {/* Navigation Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="fixed bottom-24 left-4 z-[95] w-72 bg-[#111111] border border-[#1a1a1a] rounded-2xl shadow-2xl overflow-hidden">
            {/* Search */}
            <div className="p-4 border-b border-[#1a1a1a]">
              <form onSubmit={handleSearch}>
                <div className="relative">
                  <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <Input
                    type="search"
                    placeholder="جستجو..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pr-10 bg-[#0a0a0a] border-[#222222] text-white placeholder:text-gray-500 text-sm"
                  />
                </div>
              </form>
            </div>

            {/* Nav Items */}
            <nav className="p-2">
              {navItems.map((item, index) => {
                if (item.protected && !user) return null;
                const isActive = pathname === item.href;
                const Icon = item.icon;

                return (
                  <motion.div
                    key={item.href}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}>
                    <Link
                      href={item.href}
                      onClick={handleNavClick}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                        isActive
                          ? "bg-[#6366f1]/10 text-[#6366f1]"
                          : "text-gray-400 hover:text-white hover:bg-[#1a1a1a]"
                      }`}>
                      <Icon className="w-5 h-5" />
                      <span className="font-medium">{item.label}</span>
                    </Link>
                  </motion.div>
                );
              })}

              {user && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: navItems.length * 0.05 }}>
                  <Link
                    href={`/profile/${user.username}`}
                    onClick={handleNavClick}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                      pathname.startsWith("/profile")
                        ? "bg-[#6366f1]/10 text-[#6366f1]"
                        : "text-gray-400 hover:text-white hover:bg-[#1a1a1a]"
                    }`}>
                    <User className="w-5 h-5" />
                    <span className="font-medium">پروفایل</span>
                  </Link>
                </motion.div>
              )}
            </nav>

            {/* Bottom Actions */}
            <div className="p-4 border-t border-[#1a1a1a] space-y-3">
              {user ? (
                <>
                  <Link
                    href="/create/prompt"
                    onClick={handleNavClick}
                    className="flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-xl bg-[#6366f1] hover:bg-[#5558e6] text-white text-sm font-medium transition-colors">
                    <Plus className="w-4 h-4" />
                    ایجاد پرامپت
                  </Link>

                  <div className="flex items-center gap-3">
                    <Link
                      href={`/profile/${user.username}`}
                      onClick={handleNavClick}
                      className="flex items-center gap-2 flex-1 min-w-0">
                      <div className="w-8 h-8 rounded-full bg-[#6366f1] flex items-center justify-center text-white text-sm font-medium">
                        {user.username[0].toUpperCase()}
                      </div>
                      <span className="text-sm text-gray-300 truncate">
                        {user.username}
                      </span>
                    </Link>
                    <button
                      onClick={() => {
                        logout();
                        setIsOpen(false);
                      }}
                      className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-[#1a1a1a] transition-colors">
                      <LogOut className="w-4 h-4" />
                    </button>
                  </div>
                </>
              ) : (
                <div className="flex gap-2">
                  <Link
                    href="/login"
                    onClick={handleNavClick}
                    className="flex-1 px-4 py-2.5 rounded-xl border border-[#333333] text-white text-sm font-medium hover:bg-[#1a1a1a] transition-colors text-center">
                    ورود
                  </Link>
                  <Link
                    href="/register"
                    onClick={handleNavClick}
                    className="flex-1 px-4 py-2.5 rounded-xl bg-[#6366f1] hover:bg-[#5558e6] text-white text-sm font-medium transition-colors text-center">
                    ثبت نام
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FAB Button */}
      <div className="fixed bottom-6 left-6 z-[100]">
        <motion.button
          onClick={() => setIsOpen(!isOpen)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="relative w-14 h-14 rounded-full bg-gradient-to-br from-[#6366f1] to-[#8b5cf6] text-white shadow-lg shadow-[#6366f1]/25 flex items-center justify-center transition-shadow hover:shadow-xl hover:shadow-[#6366f1]/30">
          <motion.div
            animate={{ rotate: isOpen ? 45 : 0 }}
            transition={{ duration: 0.2 }}>
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </motion.div>
        </motion.button>

        {/* Notification Badge */}
        <AnimatePresence>
          {totalCount > 0 && !isOpen && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ type: "spring", damping: 15, stiffness: 300 }}
              className="absolute -top-1 -right-1 min-w-[22px] h-[22px] px-1.5 rounded-full bg-red-500 text-white text-[11px] font-bold flex items-center justify-center shadow-lg shadow-red-500/30 border-2 border-[#0a0a0a]">
              {totalCount > 99 ? "99+" : totalCount}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Users Count Label */}
        <AnimatePresence>
          {uniqueUsersCount > 0 && !isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 5 }}
              transition={{ duration: 0.2 }}
              className="absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap px-2 py-1 rounded-lg bg-[#111111] border border-[#1a1a1a] text-[10px] text-gray-400 font-medium shadow-lg">
              {uniqueUsersCount} کاربر درخواست دارد
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
