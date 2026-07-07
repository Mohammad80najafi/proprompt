'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Brain, Sparkles, AlertCircle, CheckCircle, Lightbulb } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

interface Analysis {
  score: number;
  strengths: string[];
  improvements: string[];
  suggestions: string[];
  structure: {
    clarity: number;
    specificity: number;
    completeness: number;
  };
}

interface AIAnalysisProps {
  promptContent: string;
}

export default function AIAnalysis({ promptContent }: AIAnalysisProps) {
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAnalyze = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: promptContent }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'خطا در تحلیل');
      }

      setAnalysis(data.analysis);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطا در تحلیل پرامپت');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="bg-[#111111] border-[#1a1a1a]">
      <CardHeader>
        <CardTitle className="text-lg text-white flex items-center gap-2">
          <Brain className="w-5 h-5 text-[#6366f1]" />
          تحلیل هوش مصنوعی
        </CardTitle>
      </CardHeader>
      <CardContent>
        {!analysis ? (
          <div className="text-center py-4">
            <p className="text-gray-400 mb-4">
              پرامپت خود را با هوش مصنوعی تحلیل کنید
            </p>
            <Button
              onClick={handleAnalyze}
              disabled={loading}
              className="bg-[#6366f1] hover:bg-[#5558e6] text-white"
            >
              {loading ? (
                <>
                  <Sparkles className="w-4 h-4 ml-2 animate-spin" />
                  در حال تحلیل...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 ml-2" />
                  تحلیل کنید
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
            className="space-y-6"
          >
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-[#6366f1]/10 mb-3">
                <span className="text-3xl font-bold text-[#6366f1]">{analysis.score}</span>
              </div>
              <p className="text-sm text-gray-400">امتیاز کیفیت</p>
            </div>

            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-400">وضوح</span>
                  <span className="text-white">{analysis.structure.clarity}%</span>
                </div>
                <Progress value={analysis.structure.clarity} className="h-2 bg-[#1a1a1a]" />
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-400">جزئیات</span>
                  <span className="text-white">{analysis.structure.specificity}%</span>
                </div>
                <Progress value={analysis.structure.specificity} className="h-2 bg-[#1a1a1a]" />
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-400">تکمیل بودن</span>
                  <span className="text-white">{analysis.structure.completeness}%</span>
                </div>
                <Progress value={analysis.structure.completeness} className="h-2 bg-[#1a1a1a]" />
              </div>
            </div>

            {analysis.strengths.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-green-400 flex items-center gap-2 mb-2">
                  <CheckCircle className="w-4 h-4" />
                  نقاط قوت
                </h4>
                <ul className="space-y-1">
                  {analysis.strengths.map((strength, i) => (
                    <li key={i} className="text-sm text-gray-300 flex items-start gap-2">
                      <span className="text-green-400 mt-1">•</span>
                      {strength}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {analysis.improvements.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-yellow-400 flex items-center gap-2 mb-2">
                  <AlertCircle className="w-4 h-4" />
                  نقاط ضعف
                </h4>
                <ul className="space-y-1">
                  {analysis.improvements.map((improvement, i) => (
                    <li key={i} className="text-sm text-gray-300 flex items-start gap-2">
                      <span className="text-yellow-400 mt-1">•</span>
                      {improvement}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {analysis.suggestions.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-[#6366f1] flex items-center gap-2 mb-2">
                  <Lightbulb className="w-4 h-4" />
                  پیشنهادات
                </h4>
                <ul className="space-y-1">
                  {analysis.suggestions.map((suggestion, i) => (
                    <li key={i} className="text-sm text-gray-300 flex items-start gap-2">
                      <span className="text-[#6366f1] mt-1">•</span>
                      {suggestion}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <Button
              variant="outline"
              onClick={() => setAnalysis(null)}
              className="w-full border-[#333333] text-white"
            >
              تحلیل مجدد
            </Button>
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
}
