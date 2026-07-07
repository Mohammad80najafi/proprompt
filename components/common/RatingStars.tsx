'use client';

import { Star } from 'lucide-react';

interface RatingStarsProps {
  rating: number;
  maxRating?: number;
  size?: 'sm' | 'md' | 'lg';
  showValue?: boolean;
}

export default function RatingStars({
  rating,
  maxRating = 5,
  size = 'md',
  showValue = true,
}: RatingStarsProps) {
  const sizeClasses = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
  };

  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: maxRating }).map((_, i) => {
        const filled = i < Math.floor(rating);
        const partial = i === Math.floor(rating) && rating % 1 > 0;

        return (
          <Star
            key={i}
            className={`${sizeClasses[size]} ${
              filled
                ? 'text-yellow-500 fill-current'
                : partial
                ? 'text-yellow-500 fill-current opacity-50'
                : 'text-gray-600'
            }`}
          />
        );
      })}
      {showValue && (
        <span className="text-sm text-gray-400 mr-1">{rating.toFixed(1)}</span>
      )}
    </div>
  );
}
