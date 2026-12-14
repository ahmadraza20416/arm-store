import React from 'react';
import { Zap } from 'lucide-react';

export function ArmLogo({ variant = 'light', showPrime = false }: { variant?: 'dark' | 'light'; showPrime?: boolean }) {
  const titleColor = variant === 'dark' ? 'text-white' : 'text-[#141413] dark:text-zinc-100';

  return (
    <div className="inline-flex items-center gap-2.5 select-none group">
      {/* Liquid Glass + Obsidian Editorial Mark */}
      <span
        className={`w-8 h-8 rounded-xl flex items-center justify-center shadow-xs transition-transform duration-200 group-hover:scale-105 ${
          variant === 'dark'
            ? 'bg-white/10 border border-white/15'
            : 'bg-[#141413] dark:bg-zinc-100'
        }`}
      >
        <span className="w-2.5 h-2.5 rounded-full bg-[#D97706] dark:bg-[#B45309]" />
      </span>

      <div className="flex items-center gap-2 leading-none">
        <span className={`font-display font-bold text-xl tracking-tight ${titleColor}`}>
          ARM Store
        </span>
        {showPrime && (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FEF9EC] dark:bg-amber-500/15 border border-[#F3E1B0] dark:border-amber-500/30 text-[10px] font-heading font-bold uppercase tracking-wider text-[#A16207] dark:text-amber-300">
            <Zap className="w-2.5 h-2.5 fill-current" aria-hidden="true" />
            <span>ARM+</span>
          </span>
        )}
      </div>
    </div>
  );
}

export function PrimeBadge({ compact = false }: { compact?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1 font-heading font-semibold tracking-tight rounded-full bg-[#FEF9EC] dark:bg-amber-500/15 text-[#A16207] dark:text-amber-300 border border-[#F3E1B0] dark:border-amber-500/30 ${
        compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-0.5 text-[11px]'
      }`}
    >
      <Zap className="w-3 h-3 fill-current" aria-hidden="true" />
      <span>ARM+ Prime</span>
    </span>
  );
}
