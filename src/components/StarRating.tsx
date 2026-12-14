import React from 'react';
import { Star } from 'lucide-react';

export function StarRating({
  rating,
  count,
  size = 'sm',
  showValue = false,
}: {
  rating: number;
  count?: number;
  size?: 'xs' | 'sm' | 'md';
  showValue?: boolean;
}) {
  const iconClass = size === 'xs' ? 'w-3.5 h-3.5' : size === 'md' ? 'w-4 h-4' : 'w-3.5 h-3.5';

  return (
    <div className="inline-flex items-center gap-1.5" aria-label={`Rated ${rating} out of 5 stars`}>
      <Star className={`${iconClass} text-[#B45309] fill-[#B45309] dark:text-amber-400 dark:fill-amber-400`} aria-hidden="true" />
      <span className="font-mono-num font-semibold text-xs text-[#141413] dark:text-zinc-100">
        {rating.toFixed(1)}
      </span>
      {showValue && <span className="sr-only">out of 5</span>}
      {typeof count === 'number' && (
        <span className="font-mono-num text-xs text-[#6B6860] dark:text-zinc-400">
          ({count.toLocaleString()})
        </span>
      )}
    </div>
  );
}
