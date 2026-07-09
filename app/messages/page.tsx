"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import EmojiPicker from "emoji-picker-react";
import {
  MessageSquare,
  Send,
  Search,
  GitFork,
  Smile,
  MoreVertical,
  Phone,
  Video,
  ArrowRight,
  ArrowLeft,
  Inbox,
  CheckCheck,
  Wifi,
  WifiOff,
  Loader2,
  Image as ImageIcon,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAuth } from "@/contexts/AuthContext";
import { useSocket } from "@/contexts/SocketContext";
import ChangeRequestsPanel from "@/components/common/ChangeRequestsPanel";

interface Conversation {
  _id: string;
  user: {
    _id: string;
    username: string;
    avatar: string;
  };
  lastMessage: {
    content?: string;
    image?: string;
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
  content?: string;
  image?: string;
  createdAt: string;
  read: boolean;
}

function formatTime(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" });
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  const dayMs = 86400000;

  if (diff < dayMs && now.getDate() === d.getDate()) {
    return formatTime(dateStr);
  }
  if (diff < dayMs * 2) return "دیروز";
  if (diff < dayMs * 7) {
    return d.toLocaleDateString("fa-IR", { weekday: "short" });
  }
  return d.toLocaleDateString("fa-IR", { month: "short", day: "numeric" });
}

function groupMessagesByDate(messages: Message[]) {
  const groups: { date: string; messages: Message[] }[] = [];
  let currentDate = "";

  messages.forEach((msg) => {
    const d = new Date(msg.createdAt);
    const dateKey = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

    if (dateKey !== currentDate) {
      currentDate = dateKey;
      const now = new Date();
      const isToday = d.toDateString() === now.toDateString();
      const yesterday = new Date(now);
      yesterday.setDate(yesterday.getDate() - 1);
      const isYesterday = d.toDateString() === yesterday.toDateString();

      let label = d.toLocaleDateString("fa-IR", {
        month: "long",
        day: "numeric",
      });
      if (isToday) label = "امروز";
      if (isYesterday) label = "دیروز";

      groups.push({ date: label, messages: [] });
    }
    groups[groups.length - 1].messages.push(msg);
  });

  return groups;
}

export default function MessagesPage() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading: authLoading } = useAuth();
  const { socket, connected, onlineUsers } = useSocket();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] =
    useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<"messages" | "change-requests">(
    "messages",
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileShowChat, setMobileShowChat] = useState(false);
  const [typingUsers, setTypingUsers] = useState<Set<string>>(new Set());
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const selectedConversationRef = useRef<Conversation | null>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const emojiPickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    selectedConversationRef.current = selectedConversation;
  }, [selectedConversation]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(event.target as Node)) {
        setShowEmojiPicker(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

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
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!socket || !user) return;

    const handleNewMessage = (data: {
      senderId: string;
      senderUsername: string;
      receiverId: string;
      content: string;
      createdAt: string;
    }) => {
      const currentConv = selectedConversationRef.current;

      if (currentConv && data.senderId === currentConv.user._id) {
        const newMsg: Message = {
          _id: `temp-${Date.now()}`,
          senderId: {
            _id: data.senderId,
            username: data.senderUsername,
            avatar: "",
          },
          receiverId: {
            _id: user.id,
            username: user.username,
            avatar: user.avatar || "",
          },
          content: data.content,
          createdAt: data.createdAt,
          read: false,
        };
        setMessages((prev) => [...prev, newMsg]);
        fetch(`/api/chat/${data.senderId}`);
      }

      updateConversationLastMessage(
        data.senderId,
        data.content,
        data.createdAt,
        false,
      );
    };

    const handleSentMessage = (data: {
      senderId: string;
      receiverId: string;
      content: string;
      createdAt: string;
    }) => {
      const currentConv = selectedConversationRef.current;
      if (currentConv && data.receiverId === currentConv.user._id) {
        updateConversationLastMessage(
          data.receiverId,
          data.content,
          data.createdAt,
          true,
        );
      }
    };

    const handleTypingStart = (data: { userId: string }) => {
      setTypingUsers((prev) => new Set(prev).add(data.userId));
    };

    const handleTypingStop = (data: { userId: string }) => {
      setTypingUsers((prev) => {
        const next = new Set(prev);
        next.delete(data.userId);
        return next;
      });
    };

    socket.on("message:new", handleNewMessage);
    socket.on("message:sent", handleSentMessage);
    socket.on("typing:start", handleTypingStart);
    socket.on("typing:stop", handleTypingStop);

    return () => {
      socket.off("message:new", handleNewMessage);
      socket.off("message:sent", handleSentMessage);
      socket.off("typing:start", handleTypingStart);
      socket.off("typing:stop", handleTypingStop);
    };
  }, [socket, user]);

  const updateConversationLastMessage = (
    userId: string,
    content: string,
    createdAt: string,
    isOwn: boolean,
  ) => {
    setConversations((prev) => {
      const currentConv = selectedConversationRef.current;
      const updated = prev.map((c) => {
        if (c.user._id === userId) {
          return {
            ...c,
            lastMessage: {
              content,
              createdAt,
              senderId: isOwn ? user!.id : userId,
            },
            unreadCount: isOwn
              ? c.unreadCount
              : currentConv?.user._id === userId
                ? 0
                : c.unreadCount + 1,
          };
        }
        return c;
      });

      const idx = updated.findIndex((c) => c.user._id === userId);
      if (idx > 0) {
        const [moved] = updated.splice(idx, 1);
        updated.unshift(moved);
      } else if (idx === -1 && !isOwn) {
        fetchConversations();
      }

      return updated;
    });
  };

  const fetchConversations = async () => {
    try {
      const response = await fetch("/api/chat");
      const data = await response.json();
      setConversations(data.conversations || []);
    } catch (error) {
      console.error("Error fetching conversations:", error);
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
      console.error("Error fetching messages:", error);
    }
  };

  const handleSelectConversation = (conversation: Conversation) => {
    setSelectedConversation(conversation);
    fetchMessages(conversation.user._id);
    setMobileShowChat(true);

    const unreadDelta = conversation.unreadCount;

    setConversations((prev) =>
      prev.map((c) =>
        c._id === conversation._id ? { ...c, unreadCount: 0 } : c,
      ),
    );

    if (unreadDelta > 0 && socket) {
      socket.emit("message:read", { unreadDelta });
    }
  };

  const handleBackToList = () => {
    setMobileShowChat(false);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!newMessage.trim() && !selectedImage) || !selectedConversation || sending) return;

    const content = newMessage.trim();
    const imageToSend = selectedImage;
    setNewMessage("");
    setSelectedImage(null);
    setImagePreview(null);
    setSending(true);

    if (socket && selectedConversation) {
      socket.emit("typing:stop", { receiverId: selectedConversation.user._id });
    }

    try {
      const formData = new FormData();
      formData.append("receiverId", selectedConversation.user._id);
      if (content) formData.append("content", content);
      if (imageToSend) formData.append("image", imageToSend);

      console.log("Sending message:", { content, hasImage: !!imageToSend });

      const response = await fetch("/api/chat", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      if (!response.ok) {
        console.error("API error:", data.error);
        setNewMessage(content);
        if (imageToSend) {
          setSelectedImage(imageToSend);
          setImagePreview(URL.createObjectURL(imageToSend));
        }
        return;
      }

      setMessages((prev) => [...prev, data.message]);

      if (socket) {
        socket.emit("message:send", {
          receiverId: selectedConversation.user._id,
          content: content || (imageToSend ? "[Image]" : ""),
        });
      }

      updateConversationLastMessage(
        selectedConversation.user._id,
        content || (imageToSend ? "[Image]" : ""),
        data.message.createdAt,
        true,
      );
    } catch (error) {
      console.error("Error sending message:", error);
      setNewMessage(content);
      if (imageToSend) {
        setSelectedImage(imageToSend);
        setImagePreview(URL.createObjectURL(imageToSend));
      }
    } finally {
      setSending(false);
    }
  };

  const handleEmojiClick = (emojiObject: { emoji: string }) => {
    setNewMessage((prev) => prev + emojiObject.emoji);
    setShowEmojiPicker(false);
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith("image/")) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleTyping = useCallback(() => {
    if (!socket || !selectedConversationRef.current) return;

    socket.emit("typing:start", {
      receiverId: selectedConversationRef.current.user._id,
    });

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      if (selectedConversationRef.current) {
        socket.emit("typing:stop", {
          receiverId: selectedConversationRef.current.user._id,
        });
      }
    }, 2000);
  }, [socket]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewMessage(e.target.value);
    handleTyping();
  };

  const filteredConversations = conversations.filter(
    (c) =>
      c.user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.lastMessage.content?.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const messageGroups = groupMessagesByDate(messages);
  const isOtherOnline = selectedConversation
    ? onlineUsers.has(selectedConversation.user._id)
    : false;
  const isOtherTyping = selectedConversation
    ? typingUsers.has(selectedConversation.user._id)
    : false;

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-[#6366f1] border-t-transparent rounded-full animate-spin" />
          <span className="text-sm text-gray-500">در حال بارگذاری...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100%-5px)] sm:h-[calc(100%-5px)] overflow-hidden ">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="h-full flex sm:rounded-2xl overflow-hidden border border-white/[0.06] bg-[#0a0a0a]">
        <div
          className={`flex-1 flex flex-col bg-[#0a0a0a] min-w-0 overflow-hidden ${
            mobileShowChat ? "flex" : "hidden sm:flex"
          }`}>
          {selectedConversation ? (
            <>
              <div className="h-14 sm:h-16 border-b border-white/[0.06] flex items-center gap-2 sm:gap-3 px-3 sm:px-4 bg-[#111111]/30 backdrop-blur-sm flex-shrink-0">
                <button
                  onClick={handleBackToList}
                  className="sm:hidden p-2 -mr-1 rounded-lg text-gray-400 hover:text-white hover:bg-white/[0.05] active:bg-white/[0.1] transition-colors">
                  <ArrowRight className="w-5 h-5" />
                </button>

                <div className="relative flex-shrink-0">
                  <Avatar className="w-9 h-9 sm:w-10 sm:h-10">
                    <AvatarImage src={selectedConversation.user.avatar} />
                    <AvatarFallback className="bg-[#6366f1] text-white text-sm font-bold">
                      {selectedConversation.user.username[0].toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  {isOtherOnline && (
                    <div className="absolute -bottom-0.5 -left-0.5 w-3 h-3 rounded-full bg-[#0a0a0a] flex items-center justify-center">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-white truncate">
                    {selectedConversation.user.username}
                  </p>
                  <p
                    className={`text-[11px] ${isOtherOnline ? "text-emerald-400" : "text-gray-500"}`}>
                    {isOtherTyping ? (
                      <span className="flex items-center gap-1">
                        <Loader2 className="w-3 h-3 animate-spin" />
                        در حال تایپ...
                      </span>
                    ) : isOtherOnline ? (
                      "آنلاین"
                    ) : (
                      "آفلاین"
                    )}
                  </p>
                </div>

                <div className="hidden sm:flex items-center gap-1">
                  <div
                    className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] ${connected ? "text-emerald-400 bg-emerald-400/10" : "text-red-400 bg-red-400/10"}`}>
                    {connected ? (
                      <Wifi className="w-3 h-3" />
                    ) : (
                      <WifiOff className="w-3 h-3" />
                    )}
                    {connected ? "زنده" : "قطع"}
                  </div>
                  <button className="p-2 rounded-lg text-gray-500 hover:text-white hover:bg-white/[0.05] transition-colors">
                    <Phone className="w-4 h-4" />
                  </button>
                  <button className="p-2 rounded-lg text-gray-500 hover:text-white hover:bg-white/[0.05] transition-colors">
                    <Video className="w-4 h-4" />
                  </button>
                  <button className="p-2 rounded-lg text-gray-500 hover:text-white hover:bg-white/[0.05] transition-colors">
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </div>

                <button className="sm:hidden p-2 rounded-lg text-gray-500 hover:text-white hover:bg-white/[0.05] active:bg-white/[0.1] transition-colors">
                  <MoreVertical className="w-5 h-5" />
                </button>
              </div>

              <ScrollArea className="flex-1 min-h-0 overflow-hidden p-3 sm:p-6">
                <div className="max-w-3xl mx-auto space-y-4 sm:space-y-6">
                  {messageGroups.map((group) => (
                    <div key={group.date}>
                      <div className="flex items-center gap-4 mb-4">
                        <div className="flex-1 h-px bg-white/[0.04]" />
                        <span className="text-[11px] text-gray-600 font-medium px-3 py-1 rounded-full bg-white/[0.02] border border-white/[0.04]">
                          {group.date}
                        </span>
                        <div className="flex-1 h-px bg-white/[0.04]" />
                      </div>

                      <div className="space-y-3">
                        {group.messages.map((message, idx) => {
                          const isOwn = message.senderId._id === user?.id;
                          const isLast =
                            idx === group.messages.length - 1 ||
                            group.messages[idx + 1]?.senderId._id !==
                              message.senderId._id;

                          return (
                            <motion.div
                              key={message._id}
                              initial={{ opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.2 }}
                              className={`flex ${isOwn ? "justify-start" : "justify-end"}`}>
                              <div
                                className={`flex items-end gap-2 max-w-[75%] ${
                                  isOwn ? "flex-row-reverse" : ""
                                }`}>
                                {isLast ? (
                                  <Avatar className="w-7 h-7 flex-shrink-0 mb-5">
                                    <AvatarImage
                                      src={
                                        isOwn
                                          ? user?.avatar
                                          : selectedConversation.user.avatar
                                      }
                                    />
                                    <AvatarFallback
                                      className={`text-[10px] font-bold ${
                                        isOwn
                                          ? "bg-[#6366f1] text-white"
                                          : "bg-white/[0.06] text-gray-400"
                                      }`}>
                                      {(isOwn
                                        ? user?.username
                                        : selectedConversation.user
                                            .username)?.[0]?.toUpperCase() ||
                                        "?"}
                                    </AvatarFallback>
                                  </Avatar>
                                ) : (
                                  <div className="w-7 flex-shrink-0" />
                                )}

                                <div>
                                  {message.image && (
                                    <div className={`mb-1 ${isOwn ? "rounded-2xl rounded-br-md overflow-hidden" : "rounded-2xl rounded-bl-md overflow-hidden border border-white/[0.04]"}`}>
                                      <img
                                        src={message.image}
                                        alt="Shared image"
                                        className="max-w-full max-h-64 object-cover"
                                      />
                                    </div>
                                  )}
                                  {message.content && (
                                    <div
                                      className={`px-3 py-2 sm:px-4 sm:py-2.5 rounded-2xl ${
                                        isOwn
                                          ? "bg-[#6366f1] text-white rounded-br-md"
                                          : "bg-white/[0.06] text-gray-200 rounded-bl-md border border-white/[0.04]"
                                      }`}>
                                      <p className="text-[13px] leading-relaxed whitespace-pre-wrap">
                                        {message.content}
                                      </p>
                                    </div>
                                  )}
                                  {isLast && (
                                    <div
                                      className={`flex items-center gap-1.5 mt-1 ${
                                        isOwn
                                          ? "justify-start pl-1"
                                          : "justify-end pr-1"
                                      }`}>
                                      <span className="text-[10px] text-gray-600">
                                        {formatTime(message.createdAt)}
                                      </span>
                                      {isOwn && (
                                        <CheckCheck className="w-3 h-3 text-[#6366f1]" />
                                      )}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>
                    </div>
                  ))}

                  {isOtherTyping && (
                    <motion.div
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex justify-end">
                      <div className="flex items-end gap-2">
                        <div className="bg-white/[0.06] border border-white/[0.04] rounded-2xl rounded-bl-md px-4 py-3">
                          <div className="flex gap-1">
                            <span
                              className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce"
                              style={{ animationDelay: "0ms" }}
                            />
                            <span
                              className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce"
                              style={{ animationDelay: "150ms" }}
                            />
                            <span
                              className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce"
                              style={{ animationDelay: "300ms" }}
                            />
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  <div ref={messagesEndRef} />
                </div>
              </ScrollArea>

              <div className="p-3 sm:p-4 border-t border-white/[0.06] bg-[#111111]/20 backdrop-blur-sm flex-shrink-0">
                {/* Image Preview */}
                <AnimatePresence>
                  {imagePreview && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mb-3 max-w-3xl mx-auto">
                      <div className="relative inline-block">
                        <img
                          src={imagePreview}
                          alt="Preview"
                          className="max-h-32 rounded-xl border border-white/[0.06]"
                        />
                        <button
                          type="button"
                          onClick={removeImage}
                          className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-red-500 text-white flex items-center justify-center hover:bg-red-600 transition-colors">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Emoji Picker */}
                <AnimatePresence>
                  {showEmojiPicker && (
                    <motion.div
                      ref={emojiPickerRef}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="mb-3 max-w-3xl mx-auto">
                      <EmojiPicker
                        onEmojiClick={handleEmojiClick}
                        width="100%"
                        height={350}
                        theme={"dark" as any}
                        lazyLoadEmojis
                      />
                    </motion.div>
                  )}
                </AnimatePresence>

                <form
                  onSubmit={handleSendMessage}
                  className="max-w-3xl mx-auto flex items-end gap-2 sm:gap-3">
                  {/* Image Upload Button */}
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="p-2.5 rounded-xl text-gray-500 hover:text-gray-300 hover:bg-white/[0.04] transition-colors flex-shrink-0">
                    <ImageIcon className="w-5 h-5" />
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageSelect}
                    className="hidden"
                  />

                  <div className="flex-1 relative">
                    <Input
                      value={newMessage}
                      onChange={handleInputChange}
                      placeholder="پیام..."
                      disabled={sending}
                      className="bg-white/[0.04] border-white/[0.06] text-white text-sm placeholder:text-gray-600 rounded-2xl sm:rounded-xl pr-4 pl-10 sm:pl-12 py-2.5 sm:py-3 focus:border-[#6366f1]/30 focus:ring-[#6366f1]/10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                      className={`absolute left-3 top-1/2 -translate-y-1/2 p-1 transition-colors ${showEmojiPicker ? "text-[#6366f1]" : "text-gray-500 hover:text-gray-300"}`}>
                      <Smile className="w-4 h-4" />
                    </button>
                  </div>

                  <Button
                    type="submit"
                    disabled={(!newMessage.trim() && !selectedImage) || sending}
                    className={`p-2.5 sm:p-2.5 rounded-xl sm:rounded-xl flex-shrink-0 transition-all duration-200 ${
                      newMessage.trim() || selectedImage
                        ? "bg-[#6366f1] hover:bg-[#5558e6] text-white shadow-lg shadow-[#6366f1]/20"
                        : "bg-white/[0.04] text-gray-600"
                    }`}>
                    {sending ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <Send className="w-5 h-5" />
                    )}
                  </Button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 hidden sm:flex items-center justify-center">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="text-center">
                <div className="w-20 h-20 rounded-3xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center mx-auto mb-6">
                  <MessageSquare className="w-9 h-9 text-gray-600" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">
                  پیام‌رسان ProPrompt
                </h3>
                <p className="text-sm text-gray-500 max-w-xs mx-auto leading-relaxed">
                  یک مکالمه را از لیست سمت راست انتخاب کنید یا مکالمه جدیدی از
                  پروفایل کاربران شروع کنید
                </p>
              </motion.div>
            </div>
          )}
        </div>

        <div
          className={`w-full sm:w-80 lg:w-[340px] border-white/[0.06] bg-[#111111]/50 backdrop-blur-sm flex flex-col flex-shrink-0 sm:border-r ${
            mobileShowChat ? "hidden sm:flex" : "flex"
          }`}>
          <div className="p-3 sm:p-4 pb-2 sm:pb-3">
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <h1 className="text-lg font-bold text-white">پیام‌ها</h1>
              <button
                onClick={() => router.back()}
                className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/[0.05] active:bg-white/[0.1] transition-colors">
                <ArrowLeft className="w-5 h-5" />
              </button>
            </div>

            <div className="flex gap-1 p-1 rounded-xl bg-white/[0.03] border border-white/[0.06]">
              <button
                onClick={() => setActiveTab("messages")}
                className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-200 ${
                  activeTab === "messages"
                    ? "bg-[#6366f1]/15 text-[#6366f1] shadow-sm"
                    : "text-gray-500 hover:text-gray-300"
                }`}>
                <MessageSquare className="w-3.5 h-3.5" />
                پیام‌ها
              </button>
              <button
                onClick={() => setActiveTab("change-requests")}
                className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-200 ${
                  activeTab === "change-requests"
                    ? "bg-[#6366f1]/15 text-[#6366f1] shadow-sm"
                    : "text-gray-500 hover:text-gray-300"
                }`}>
                <GitFork className="w-3.5 h-3.5" />
                درخواست تغییرات
              </button>
            </div>
          </div>

          {activeTab === "messages" ? (
            <>
              <div className="px-4 pb-3">
                <div className="relative">
                  <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <Input
                    placeholder="جستجوی مکالمه..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pr-10 bg-white/[0.03] border-white/[0.06] text-white text-sm placeholder:text-gray-600 focus:border-[#6366f1]/30 focus:ring-[#6366f1]/10"
                  />
                </div>
              </div>

              <ScrollArea className="flex-1 min-h-0 overflow-hidden">
                {filteredConversations.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 px-4">
                    <div className="w-14 h-14 rounded-2xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center mb-4">
                      <Inbox className="w-6 h-6 text-gray-600" />
                    </div>
                    <p className="text-sm text-gray-500 text-center">
                      {searchQuery
                        ? "نتیجه‌ای یافت نشد"
                        : "هنوز مکالمه‌ای ندارید"}
                    </p>
                  </div>
                ) : (
                  <div className="px-2 pb-2">
                    {filteredConversations.map((conversation, i) => {
                      const isSelected =
                        selectedConversation?._id === conversation._id;
                      const hasUnread = conversation.unreadCount > 0;
                      const isOnline = onlineUsers.has(conversation.user._id);

                      return (
                        <motion.button
                          key={conversation._id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.03 }}
                          onClick={() => handleSelectConversation(conversation)}
                          className={`w-full flex items-center gap-2.5 sm:gap-3 p-2.5 sm:p-3 rounded-xl transition-all duration-200 mb-0.5 ${
                            isSelected
                              ? "bg-[#6366f1]/10 border border-[#6366f1]/20"
                              : "hover:bg-white/[0.03] border border-transparent active:bg-white/[0.06]"
                          }`}>
                          <div className="relative flex-shrink-0">
                            <Avatar className="w-10 h-10 sm:w-11 sm:h-11">
                              <AvatarImage src={conversation.user.avatar} />
                              <AvatarFallback
                                className={`text-sm font-bold ${
                                  isSelected
                                    ? "bg-[#6366f1] text-white"
                                    : "bg-white/[0.06] text-gray-400"
                                }`}>
                                {conversation.user.username[0].toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            {isOnline && (
                              <div className="absolute -bottom-0.5 -left-0.5 w-3.5 h-3.5 rounded-full bg-[#111111] flex items-center justify-center">
                                <div className="w-2 h-2 rounded-full bg-emerald-400" />
                              </div>
                            )}
                          </div>

                          <div className="flex-1 min-w-0 text-right">
                            <div className="flex items-center justify-between mb-0.5">
                              <p
                                className={`text-sm font-semibold truncate ${
                                  hasUnread ? "text-white" : "text-gray-300"
                                }`}>
                                {conversation.user.username}
                              </p>
                              <span className="text-[11px] text-gray-600 flex-shrink-0 mr-2">
                                {formatDate(conversation.lastMessage.createdAt)}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <p
                                className={`text-xs truncate flex-1 ${
                                  hasUnread ? "text-gray-400" : "text-gray-600"
                                }`}>
                                {conversation.lastMessage.senderId ===
                                  user?.id && (
                                  <span className="text-gray-600">شما: </span>
                                )}
                                {conversation.lastMessage.image && !conversation.lastMessage.content && (
                                  <span className="flex items-center gap-1">
                                    <ImageIcon className="w-3 h-3 inline" />
                                    عکس
                                  </span>
                                )}
                                {conversation.lastMessage.content}
                              </p>
                              {hasUnread && (
                                <span className="flex-shrink-0 w-5 h-5 rounded-full bg-[#6366f1] text-white text-[10px] font-bold flex items-center justify-center">
                                  {conversation.unreadCount}
                                </span>
                              )}
                            </div>
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>
                )}
              </ScrollArea>
            </>
          ) : (
            <ScrollArea className="flex-1 min-h-0 overflow-hidden">
              <div className="p-3">
                <ChangeRequestsPanel isOwner={true} />
              </div>
            </ScrollArea>
          )}
        </div>
      </motion.div>
    </div>
  );
}
