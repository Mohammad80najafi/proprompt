'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { MessageSquare, Send, Search, ArrowLeft, GitFork } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useAuth } from '@/contexts/AuthContext';
import ChangeRequestsPanel from '@/components/common/ChangeRequestsPanel';

interface Conversation {
  _id: string;
  user: {
    _id: string;
    username: string;
    avatar: string;
  };
  lastMessage: {
    content: string;
    createdAt: string;
    senderId: string;
  };
  unreadCount: number;
}

interface Message {
  _id: string;
  senderId: {
    _id: string;
    username: string;
    avatar: string;
  };
  receiverId: {
    _id: string;
    username: string;
    avatar: string;
  };
  content: string;
  createdAt: string;
}

export default function MessagesPage() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading: authLoading } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<'messages' | 'change-requests'>('messages');

  useEffect(() => {
    if (!authLoading && !user) {
      router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [user, authLoading, router, pathname]);

  useEffect(() => {
    if (user) {
      fetchConversations();
    }
  }, [user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchConversations = async () => {
    try {
      const response = await fetch('/api/chat');
      const data = await response.json();
      setConversations(data.conversations || []);
    } catch (error) {
      console.error('Error fetching conversations:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (userId: string) => {
    try {
      const response = await fetch(`/api/chat/${userId}`);
      const data = await response.json();
      setMessages(data.messages || []);
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  const handleSelectConversation = (conversation: Conversation) => {
    setSelectedConversation(conversation);
    fetchMessages(conversation.user._id);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedConversation || sending) return;

    setSending(true);
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          receiverId: selectedConversation.user._id,
          content: newMessage.trim(),
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setMessages([...messages, data.message]);
        setNewMessage('');
      }
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setSending(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-gray-400">در حال بارگذاری...</div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-8rem)]">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="h-full flex"
      >
        <div className="w-80 border-l border-[#1a1a1a] bg-[#111111] flex flex-col">
          {/* Tabs */}
          <div className="flex border-b border-[#1a1a1a]">
            <button
              onClick={() => setActiveTab('messages')}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium transition-colors ${
                activeTab === 'messages'
                  ? 'text-[#6366f1] border-b-2 border-[#6366f1]'
                  : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              پیام‌ها
            </button>
            <button
              onClick={() => setActiveTab('change-requests')}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium transition-colors ${
                activeTab === 'change-requests'
                  ? 'text-[#6366f1] border-b-2 border-[#6366f1]'
                  : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              <GitFork className="w-4 h-4" />
              درخواست تغییرات
            </button>
          </div>

          {activeTab === 'messages' ? (
            <>
              <div className="p-4 border-b border-[#1a1a1a]">
                <div className="relative">
                  <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <Input
                    placeholder="جستجوی کاربر..."
                    className="pr-10 bg-[#1a1a1a] border-[#222222] text-white text-sm"
                  />
                </div>
              </div>

              <ScrollArea className="flex-1">
                {conversations.length === 0 ? (
                  <div className="p-4 text-center text-gray-500 text-sm">
                    هنوز مکالمه‌ای ندارید
                  </div>
                ) : (
                  <div className="p-2">
                    {conversations.map((conversation) => (
                      <button
                        key={conversation._id}
                        onClick={() => handleSelectConversation(conversation)}
                        className={`w-full flex items-center gap-3 p-3 rounded-lg transition-colors ${
                          selectedConversation?._id === conversation._id
                            ? 'bg-[#6366f1]/10'
                            : 'hover:bg-[#1a1a1a]'
                        }`}
                      >
                        <Avatar className="w-10 h-10">
                          <AvatarImage src={conversation.user.avatar} />
                          <AvatarFallback className="bg-[#6366f1] text-white">
                            {conversation.user.username[0].toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0 text-right">
                          <p className="text-sm font-medium text-white truncate">
                            {conversation.user.username}
                          </p>
                          <p className="text-xs text-gray-500 truncate">
                            {conversation.lastMessage.content}
                          </p>
                        </div>
                        {conversation.unreadCount > 0 && (
                          <span className="w-5 h-5 rounded-full bg-[#6366f1] text-white text-xs flex items-center justify-center">
                            {conversation.unreadCount}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </>
          ) : (
            <ScrollArea className="flex-1">
              <div className="p-4">
                <ChangeRequestsPanel isOwner={true} />
              </div>
            </ScrollArea>
          )}
        </div>

        <div className="flex-1 flex flex-col bg-[#0a0a0a]">
          {selectedConversation ? (
            <>
              <div className="h-16 border-b border-[#1a1a1a] flex items-center gap-3 px-4">
                <Avatar className="w-10 h-10">
                  <AvatarImage src={selectedConversation.user.avatar} />
                  <AvatarFallback className="bg-[#6366f1] text-white">
                    {selectedConversation.user.username[0].toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium text-white">{selectedConversation.user.username}</p>
                  <p className="text-xs text-gray-500">آنلاین</p>
                </div>
              </div>

              <ScrollArea className="flex-1 p-4">
                <div className="space-y-4">
                  {messages.map((message) => {
                    const isOwn = message.senderId._id === user?.id;
                    return (
                      <div
                        key={message._id}
                        className={`flex ${isOwn ? 'justify-start' : 'justify-end'}`}
                      >
                        <div
                          className={`max-w-[70%] p-3 rounded-2xl ${
                            isOwn
                              ? 'bg-[#6366f1] text-white rounded-br-sm'
                              : 'bg-[#1a1a1a] text-gray-300 rounded-bl-sm'
                          }`}
                        >
                          <p className="text-sm">{message.content}</p>
                          <p className="text-xs opacity-70 mt-1">
                            {new Date(message.createdAt).toLocaleTimeString('fa-IR', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>
              </ScrollArea>

              <div className="p-4 border-t border-[#1a1a1a]">
                <form onSubmit={handleSendMessage} className="flex gap-3">
                  <Input
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="پیام خود را بنویسید..."
                    className="flex-1 bg-[#111111] border-[#1a1a1a] text-white"
                    disabled={sending}
                  />
                  <Button
                    type="submit"
                    disabled={!newMessage.trim() || sending}
                    className="bg-[#6366f1] hover:bg-[#5558e6] text-white"
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <MessageSquare className="w-12 h-12 mx-auto mb-4 text-gray-600" />
                <p className="text-gray-400 text-lg mb-2">یک مکالمه انتخاب کنید</p>
                <p className="text-gray-500 text-sm">یا مکالمه جدیدی شروع کنید</p>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
