'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { MessageSquare, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';

interface Comment {
  _id: string;
  userId: {
    _id: string;
    username: string;
    avatar: string;
  };
  content: string;
  createdAt: string;
}

interface CommentsSectionProps {
  targetId: string;
  targetType: 'prompt' | 'skill';
}

export default function CommentsSection({ targetId, targetType }: CommentsSectionProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchComments();
  }, [targetId, targetType]);

  const fetchComments = async () => {
    try {
      const response = await fetch(`/api/social/comment?targetId=${targetId}&targetType=${targetType}`);
      if (response.ok) {
        const data = await response.json();
        setComments(data.comments || []);
      }
    } catch (error) {
      console.error('Error fetching comments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || submitting) return;

    setSubmitting(true);
    try {
      const response = await fetch('/api/social/comment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetId, targetType, content: newComment.trim() }),
      });

      if (response.ok) {
        const data = await response.json();
        setComments([data.comment, ...comments]);
        setNewComment('');
      }
    } catch (error) {
      console.error('Error posting comment:', error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="bg-[#111111] border-[#1a1a1a] mt-6">
      <CardHeader>
        <CardTitle className="text-lg text-white flex items-center gap-2">
          <MessageSquare className="w-5 h-5" />
          نظرات ({comments.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        {user ? (
          <form onSubmit={handleSubmit} className="mb-6">
            <Textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="نظر خود را بنویسید..."
              className="bg-[#1a1a1a] border-[#333333] text-white min-h-[80px] mb-3"
            />
            <div className="flex justify-end">
              <Button
                type="submit"
                disabled={!newComment.trim() || submitting}
                className="bg-[#6366f1] hover:bg-[#5558e6] text-white"
              >
                <Send className="w-4 h-4 ml-2" />
                {submitting ? 'در حال ارسال...' : 'ارسال'}
              </Button>
            </div>
          </form>
        ) : (
          <div className="text-center py-4 mb-6 border border-[#222222] rounded-lg">
            <p className="text-gray-400 text-sm">
              برای ارسال نظر{' '}
              <button onClick={() => router.push(`/login?redirect=${encodeURIComponent(pathname)}`)} className="text-[#6366f1] hover:underline">
                وارد شوید
              </button>
            </p>
          </div>
        )}

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#1a1a1a]" />
                  <div className="flex-1">
                    <div className="h-3 bg-[#1a1a1a] rounded w-1/4 mb-2" />
                    <div className="h-3 bg-[#1a1a1a] rounded w-3/4" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : comments.length === 0 ? (
          <p className="text-center text-gray-500 py-4">هنوز نظری ثبت نشده است</p>
        ) : (
          <div className="space-y-4">
            {comments.map((comment, index) => (
              <motion.div
                key={comment._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: index * 0.05 }}
                className="flex gap-3"
              >
                <Avatar className="w-8 h-8">
                  <AvatarImage src={comment.userId.avatar} />
                  <AvatarFallback className="bg-[#6366f1] text-white text-xs">
                    {comment.userId.username[0].toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-medium text-white">{comment.userId.username}</span>
                    <span className="text-xs text-gray-500">
                      {new Date(comment.createdAt).toLocaleDateString('fa-IR')}
                    </span>
                  </div>
                  <p className="text-sm text-gray-300">{comment.content}</p>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
