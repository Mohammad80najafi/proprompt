'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GitFork, Check, X, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Link from 'next/link';
import { useSocket } from '@/contexts/SocketContext';

interface ChangeRequest {
  _id: string;
  promptId: {
    _id: string;
    title: string;
  };
  requesterId: {
    _id: string;
    username: string;
    avatar: string;
  };
  originalTitle: string;
  newTitle: string;
  originalDescription: string;
  newDescription: string;
  originalContent: string;
  newContent: string;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: string;
}

interface DiffLine {
  type: 'added' | 'removed' | 'unchanged';
  content: string;
  lineNumber: number;
}

function computeDiff(oldText: string, newText: string): DiffLine[] {
  const oldLines = oldText.split('\n');
  const newLines = newText.split('\n');
  const result: DiffLine[] = [];

  const maxLen = Math.max(oldLines.length, newLines.length);

  for (let i = 0; i < maxLen; i++) {
    const oldLine = oldLines[i];
    const newLine = newLines[i];

    if (oldLine === undefined) {
      result.push({ type: 'added', content: newLine, lineNumber: i + 1 });
    } else if (newLine === undefined) {
      result.push({ type: 'removed', content: oldLine, lineNumber: i + 1 });
    } else if (oldLine !== newLine) {
      result.push({ type: 'removed', content: oldLine, lineNumber: i + 1 });
      result.push({ type: 'added', content: newLine, lineNumber: i + 1 });
    } else {
      result.push({ type: 'unchanged', content: oldLine, lineNumber: i + 1 });
    }
  }

  return result;
}

export default function ChangeRequestsPanel({ isOwner }: { isOwner: boolean }) {
  const { socket } = useSocket();
  const [requests, setRequests] = useState<ChangeRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const response = await fetch('/api/change-requests');
      const data = await response.json();
      setRequests(data.changeRequests || []);
    } catch (error) {
      console.error('Error fetching change requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (id: string) => {
    setProcessingId(id);
    try {
      const response = await fetch(`/api/change-requests/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'accepted' }),
      });

      if (response.ok) {
        setRequests((prev) =>
          prev.map((r) => (r._id === id ? { ...r, status: 'accepted' as const } : r))
        );
        if (socket) {
          socket.emit('change-request:resolved', { id, status: 'accepted' });
        }
      }
    } catch (error) {
      console.error('Error accepting change request:', error);
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (id: string) => {
    setProcessingId(id);
    try {
      const response = await fetch(`/api/change-requests/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'rejected' }),
      });

      if (response.ok) {
        setRequests((prev) =>
          prev.map((r) => (r._id === id ? { ...r, status: 'rejected' as const } : r))
        );
        if (socket) {
          socket.emit('change-request:resolved', { id, status: 'rejected' });
        }
      }
    } catch (error) {
      console.error('Error rejecting change request:', error);
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="w-6 h-6 text-[#6366f1] animate-spin" />
      </div>
    );
  }

  if (requests.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <GitFork className="w-8 h-8 mx-auto mb-2 opacity-50" />
        <p>درخواست تغییری وجود ندارد</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {requests.map((request) => {
        const isExpanded = expandedId === request._id;
        const contentDiff = computeDiff(request.originalContent, request.newContent);
        const titleChanged = request.originalTitle !== request.newTitle;
        const descChanged = request.originalDescription !== request.newDescription;
        const contentChanged = request.originalContent !== request.newContent;

        return (
          <motion.div
            key={request._id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-lg border border-[#1a1a1a] bg-[#111111] overflow-hidden"
          >
            {/* Header */}
            <div className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Avatar className="w-8 h-8">
                    <AvatarImage src={request.requesterId?.avatar} />
                    <AvatarFallback className="bg-[#6366f1] text-white text-xs">
                      {request.requesterId?.username?.[0]?.toUpperCase() || '?'}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-white">
                        {request.requesterId?.username}
                      </span>
                      <Badge
                        variant="outline"
                        className={
                          request.status === 'pending'
                            ? 'border-yellow-500/50 text-yellow-500'
                            : request.status === 'accepted'
                            ? 'border-green-500/50 text-green-500'
                            : 'border-red-500/50 text-red-500'
                        }
                      >
                        {request.status === 'pending'
                          ? 'در انتظار بررسی'
                          : request.status === 'accepted'
                          ? 'پذیرفته شده'
                          : 'رد شده'}
                      </Badge>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      برای{' '}
                      <Link
                        href={`/prompt/${request.promptId?._id}`}
                        className="text-[#6366f1] hover:underline"
                      >
                        {request.promptId?.title}
                      </Link>
                      {' • '}
                      {new Date(request.createdAt).toLocaleDateString('fa-IR')}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setExpandedId(isExpanded ? null : request._id)}
                  className="p-1 text-gray-400 hover:text-white transition-colors"
                >
                  {isExpanded ? (
                    <ChevronUp className="w-5 h-5" />
                  ) : (
                    <ChevronDown className="w-5 h-5" />
                  )}
                </button>
              </div>

              {/* Change summary */}
              <div className="mt-3 flex flex-wrap gap-2 text-xs">
                {titleChanged && (
                  <Badge variant="secondary" className="bg-[#1a1a1a] text-gray-400">
                    عنوان تغییر یافته
                  </Badge>
                )}
                {descChanged && (
                  <Badge variant="secondary" className="bg-[#1a1a1a] text-gray-400">
                    توضیحات تغییر یافته
                  </Badge>
                )}
                {contentChanged && (
                  <Badge variant="secondary" className="bg-[#1a1a1a] text-gray-400">
                    محتوا تغییر یافته
                  </Badge>
                )}
              </div>
            </div>

            {/* Expanded diff view */}
            <AnimatePresence>
              {isExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="border-t border-[#1a1a1a] overflow-hidden"
                >
                  <div className="p-4 space-y-4">
                    {/* Title diff */}
                    {titleChanged && (
                      <div className="rounded-lg border border-[#222222] overflow-hidden">
                        <div className="px-3 py-1.5 bg-[#1a1a1a] text-xs text-gray-400 font-medium">
                          عنوان
                        </div>
                        <div className="divide-y divide-[#222222]">
                          <div className="px-3 py-1.5 bg-red-500/10 text-red-400 font-mono text-xs">
                            - {request.originalTitle}
                          </div>
                          <div className="px-3 py-1.5 bg-green-500/10 text-green-400 font-mono text-xs">
                            + {request.newTitle}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Description diff */}
                    {descChanged && (
                      <div className="rounded-lg border border-[#222222] overflow-hidden">
                        <div className="px-3 py-1.5 bg-[#1a1a1a] text-xs text-gray-400 font-medium">
                          توضیحات
                        </div>
                        <div className="divide-y divide-[#222222]">
                          <div className="px-3 py-1.5 bg-red-500/10 text-red-400 font-mono text-xs whitespace-pre-wrap">
                            - {request.originalDescription}
                          </div>
                          <div className="px-3 py-1.5 bg-green-500/10 text-green-400 font-mono text-xs whitespace-pre-wrap">
                            + {request.newDescription}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Content diff */}
                    {contentChanged && (
                      <div className="rounded-lg border border-[#222222] overflow-hidden">
                        <div className="px-3 py-1.5 bg-[#1a1a1a] text-xs text-gray-400 font-medium">
                          محتوا
                        </div>
                        <div className="max-h-64 overflow-y-auto">
                          {contentDiff.map((line, index) => (
                            <div
                              key={index}
                              className={`px-3 py-0.5 font-mono text-xs ${
                                line.type === 'added'
                                  ? 'bg-green-500/10 text-green-400'
                                  : line.type === 'removed'
                                  ? 'bg-red-500/10 text-red-400'
                                  : 'text-gray-400'
                              }`}
                            >
                              <span className="inline-block w-6 text-gray-600 select-none">
                                {line.lineNumber}
                              </span>
                              <span className="mr-1">
                                {line.type === 'added' ? '+' : line.type === 'removed' ? '-' : ' '}
                              </span>
                              {line.content}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Accept/Reject buttons */}
                    {request.status === 'pending' && isOwner && (
                      <div className="flex gap-3 pt-2">
                        <Button
                          size="sm"
                          onClick={() => handleAccept(request._id)}
                          disabled={processingId === request._id}
                          className="bg-green-600 hover:bg-green-700 text-white"
                        >
                          {processingId === request._id ? (
                            <Loader2 className="w-4 h-4 animate-spin ml-2" />
                          ) : (
                            <Check className="w-4 h-4 ml-2" />
                          )}
                          پذیرش
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleReject(request._id)}
                          disabled={processingId === request._id}
                          className="border-red-500/50 text-red-500 hover:bg-red-500/10"
                        >
                          {processingId === request._id ? (
                            <Loader2 className="w-4 h-4 animate-spin ml-2" />
                          ) : (
                            <X className="w-4 h-4 ml-2" />
                          )}
                          رد
                        </Button>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </div>
  );
}
