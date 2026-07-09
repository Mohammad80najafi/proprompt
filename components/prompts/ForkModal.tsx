'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, GitFork, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface PromptData {
  _id: string;
  title: string;
  description: string;
  content: string;
  creatorId: {
    _id: string;
    username: string;
  };
}

interface ForkModalProps {
  isOpen: boolean;
  onClose: () => void;
  prompt: PromptData;
  onSubmit: (data: {
    newTitle: string;
    newDescription: string;
    newContent: string;
  }) => Promise<void>;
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

export default function ForkModal({ isOpen, onClose, prompt, onSubmit }: ForkModalProps) {
  const [newTitle, setNewTitle] = useState(prompt.title);
  const [newDescription, setNewDescription] = useState(prompt.description);
  const [newContent, setNewContent] = useState(prompt.content);
  const [activeTab, setActiveTab] = useState<'edit' | 'diff'>('edit');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setNewTitle(prompt.title);
    setNewDescription(prompt.description);
    setNewContent(prompt.content);
    setActiveTab('edit');
    setError('');
  }, [prompt]);

  const diff = computeDiff(prompt.content, newContent);
  const titleDiff = prompt.title !== newTitle;
  const descriptionDiff = prompt.description !== newDescription;
  const contentDiff = prompt.content !== newContent;
  const hasChanges = titleDiff || descriptionDiff || contentDiff;

  const handleSubmit = async () => {
    if (!hasChanges) {
      setError('لطفاً حداقل یک تغییر ایجاد کنید');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await onSubmit({ newTitle, newDescription, newContent });
      onClose();
    } catch (err: any) {
      setError(err.message || 'خطا در ارسال درخواست');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black/80 flex items-end sm:items-center justify-center z-50 p-0 sm:p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-[#111111] border border-[#1a1a1a] rounded-t-2xl sm:rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col"
        >
          {/* Header */}
          <div className="p-4 sm:p-6 border-b border-[#1a1a1a] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#6366f1]/10 flex items-center justify-center">
                <GitFork className="w-5 h-5 text-[#6366f1]" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">فورک و درخواست تغییرات</h2>
                <p className="text-sm text-gray-500">تغییرات خود را اعمال کرده و درخواست دهید</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="text-gray-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>

          {/* Tabs */}
          <div className="px-4 sm:px-6 pt-4">
            <div className="flex gap-2 border-b border-[#1a1a1a]">
              <button
                onClick={() => setActiveTab('edit')}
                className={`px-4 py-2 text-sm font-medium transition-colors ${
                  activeTab === 'edit'
                    ? 'text-[#6366f1] border-b-2 border-[#6366f1]'
                    : 'text-gray-500 hover:text-gray-300'
                }`}
              >
                ویرایش
              </button>
              <button
                onClick={() => setActiveTab('diff')}
                className={`px-4 py-2 text-sm font-medium transition-colors ${
                  activeTab === 'diff'
                    ? 'text-[#6366f1] border-b-2 border-[#6366f1]'
                    : 'text-gray-500 hover:text-gray-300'
                }`}
              >
                مقایسه تغییرات
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6">
            {error && (
              <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center gap-2 text-red-400 text-sm">
                <AlertCircle className="w-4 h-4" />
                {error}
              </div>
            )}

            {activeTab === 'edit' ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    عنوان
                    {titleDiff && (
                      <span className="mr-2 text-xs text-[#6366f1]">تغییر یافته</span>
                    )}
                  </label>
                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-[#0a0a0a] border border-[#222222] text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-[#6366f1]/50 focus:border-[#6366f1] transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    توضیحات
                    {descriptionDiff && (
                      <span className="mr-2 text-xs text-[#6366f1]">تغییر یافته</span>
                    )}
                  </label>
                  <textarea
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                    rows={2}
                    className="w-full px-4 py-3 rounded-xl bg-[#0a0a0a] border border-[#222222] text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-[#6366f1]/50 focus:border-[#6366f1] transition-all resize-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    محتوا
                    {contentDiff && (
                      <span className="mr-2 text-xs text-[#6366f1]">تغییر یافته</span>
                    )}
                  </label>
                  <textarea
                    value={newContent}
                    onChange={(e) => setNewContent(e.target.value)}
                    rows={12}
                    className="w-full px-4 py-3 rounded-xl bg-[#0a0a0a] border border-[#222222] text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-[#6366f1]/50 focus:border-[#6366f1] transition-all resize-none font-mono text-sm"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Title diff */}
                {titleDiff && (
                  <div className="rounded-lg border border-[#222222] overflow-hidden">
                    <div className="px-4 py-2 bg-[#1a1a1a] text-sm text-gray-400 font-medium">
                      عنوان
                    </div>
                    <div className="divide-y divide-[#222222]">
                      <div className="px-4 py-2 bg-red-500/10 text-red-400 font-mono text-sm">
                        - {prompt.title}
                      </div>
                      <div className="px-4 py-2 bg-green-500/10 text-green-400 font-mono text-sm">
                        + {newTitle}
                      </div>
                    </div>
                  </div>
                )}

                {/* Description diff */}
                {descriptionDiff && (
                  <div className="rounded-lg border border-[#222222] overflow-hidden">
                    <div className="px-4 py-2 bg-[#1a1a1a] text-sm text-gray-400 font-medium">
                      توضیحات
                    </div>
                    <div className="divide-y divide-[#222222]">
                      <div className="px-4 py-2 bg-red-500/10 text-red-400 font-mono text-sm whitespace-pre-wrap">
                        - {prompt.description}
                      </div>
                      <div className="px-4 py-2 bg-green-500/10 text-green-400 font-mono text-sm whitespace-pre-wrap">
                        + {newDescription}
                      </div>
                    </div>
                  </div>
                )}

                {/* Content diff */}
                {contentDiff ? (
                  <div className="rounded-lg border border-[#222222] overflow-hidden">
                    <div className="px-4 py-2 bg-[#1a1a1a] text-sm text-gray-400 font-medium">
                      محتوا
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                      {diff.map((line, index) => (
                        <div
                          key={index}
                          className={`px-4 py-1 font-mono text-sm ${
                            line.type === 'added'
                              ? 'bg-green-500/10 text-green-400'
                              : line.type === 'removed'
                              ? 'bg-red-500/10 text-red-400'
                              : 'text-gray-400'
                          }`}
                        >
                          <span className="inline-block w-8 text-gray-600 select-none">
                            {line.lineNumber}
                          </span>
                          <span className="mr-2">
                            {line.type === 'added' ? '+' : line.type === 'removed' ? '-' : ' '}
                          </span>
                          {line.content}
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    محتوا تغییری نکرده است
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-4 sm:p-6 border-t border-[#1a1a1a] flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <Button
              onClick={handleSubmit}
              disabled={submitting || !hasChanges}
              className="bg-[#6366f1] hover:bg-[#5558e6] text-white"
            >
              {submitting ? 'در حال ارسال...' : 'درخواست تغییرات'}
            </Button>
            <Button
              variant="outline"
              onClick={onClose}
              className="border-[#333333] text-white"
            >
              انصراف
            </Button>
            {hasChanges && (
              <span className="text-sm text-[#6366f1] mr-4 hidden sm:block">
                تغییرات: {[titleDiff && 'عنوان', descriptionDiff && 'توضیحات', contentDiff && 'محتوا'].filter(Boolean).join('، ')}
              </span>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
