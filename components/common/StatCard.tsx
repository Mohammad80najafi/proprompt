'use client';

import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface StatCardProps {
  icon: LucideIcon;
  value: string;
  label: string;
  index?: number;
}

export default function StatCard({ icon: Icon, value, label, index = 0 }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
    >
      <Card className="bg-[#111111] border-[#1a1a1a] hover:border-[#6366f1]/30 transition-colors">
        <CardContent className="p-6 text-center">
          <motion.div
            whileHover={{ scale: 1.1 }}
            className="w-12 h-12 mx-auto mb-3 rounded-xl bg-[#6366f1]/10 flex items-center justify-center"
          >
            <Icon className="w-6 h-6 text-[#6366f1]" />
          </motion.div>
          <p className="text-2xl font-bold text-white mb-1">{value}</p>
          <p className="text-sm text-gray-400">{label}</p>
        </CardContent>
      </Card>
    </motion.div>
  );
}
