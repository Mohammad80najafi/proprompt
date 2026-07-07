'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Wand2, Copy, Check, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';

interface AIEnhanceProps {
  promptContent: string;
  onUseEnhanced: (enhanced: string) => void;
}

export default function AIEnhance({ promptContent, onUseEnhanced }: AIEnhanceProps) {
  const [enhanced, setEnhanced] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const handleEnhance = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/ai/enhance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: promptContent }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'خطا در بهبود');
      }

      setEnhanced(data.enhanced);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطا در بهبود پرامپت');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(enhanced);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card className="bg-[#111111] border-[#1a1a1a]">
      <CardHeader>
        <CardTitle className="text-lg text-white flex items-center gap-2">
          <Wand2 className="w-5 h-5 text-purple-500" />
          بهبود با هوش مصنوعی
        </CardTitle>
      </CardHeader>
      <CardContent>
        {!enhanced ? (
          <div className="text-center py-4">
            <p className="text-gray-400 mb-4">
              پرامپت خود را با هوش مصنوعی بهبود دهید
            </p>
            <Button
              onClick={handleEnhance}
              disabled={loading}
              className="bg-purple-600 hover:bg-purple-700 text-white"
            >
              {loading ? (
                <>
                  <Wand2 className="w-4 h-4 ml-2 animate-pulse" />
                  در حال بهبود...
                </>
              ) : (
                <>
                  <Wand2 className="w-4 h-4 ml-2" />
                  بهبود دهید
                </>
              )}
            </Button>
            {error && (
              <p className="text-red-400 text-sm mt-3">{error}</p>
            )}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div className="relative">
              <pre className="bg-[#0a0a0a] p-4 rounded-lg overflow-x-auto text-sm text-gray-300 font-mono whitespace-pre-wrap max-h-64 overflow-y-auto">
                {enhanced}
              </pre>
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={handleCopy}
                className="flex-1 border-[#333333] text-white"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 ml-2" />
                    کپی شد
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 ml-2" />
                    کپی
                  </>
                )}
              </Button>
              <Button
                onClick={() => onUseEnhanced(enhanced)}
                className="flex-1 bg-[#6366f1] hover:bg-[#5558e6] text-white"
              >
                استفاده از نسخه بهبود یافته
                <ArrowRight className="w-4 h-4 mr-2" />
              </Button>
            </div>

            <Button
              variant="ghost"
              onClick={() => setEnhanced('')}
              className="w-full text-gray-400 hover:text-white"
            >
              بهبود مجدد
            </Button>
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
}
