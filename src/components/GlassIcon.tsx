import type { LucideIcon } from 'lucide-react';

export type GlassTint =
  | 'sapphire'
  | 'crystal'
  | 'indigo'
  | 'emerald'
  | 'amber'
  | 'rose'
  | 'slate';

export type GlassSize = 'sm' | 'md' | 'lg' | 'xl';

interface GlassIconProps {
  icon: LucideIcon;
  tint?: GlassTint;
  size?: GlassSize;
  className?: string;
}

const TINT_CLASSES: Record<GlassTint, string> = {
  sapphire:
    'bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-700 text-white',
  crystal:
    'bg-gradient-to-br from-white via-sky-50 to-blue-100 text-blue-700',
  indigo:
    'bg-gradient-to-br from-indigo-500 via-indigo-600 to-blue-700 text-white',
  emerald:
    'bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-700 text-white',
  amber:
    'bg-gradient-to-br from-amber-400 via-amber-500 to-orange-600 text-white',
  rose:
    'bg-gradient-to-br from-rose-500 via-rose-600 to-pink-700 text-white',
  slate:
    'bg-gradient-to-br from-slate-100 via-slate-200 to-slate-300 text-slate-700',
};

const SIZE_CLASSES: Record<GlassSize, { box: string; icon: string }> = {
  sm: { box: 'h-7 w-7 rounded-lg', icon: 'h-3.5 w-3.5' },
  md: { box: 'h-9 w-9 rounded-xl', icon: 'h-4 w-4' },
  lg: { box: 'h-11 w-11 rounded-2xl', icon: 'h-5 w-5' },
  xl: { box: 'h-14 w-14 rounded-2xl', icon: 'h-6 w-6' },
};

export function GlassIcon({
  icon: Icon,
  tint = 'sapphire',
  size = 'md',
  className = '',
}: GlassIconProps) {
  const { box, icon } = SIZE_CLASSES[size];
  return (
    <span
      className={`glass-icon-3d inline-flex shrink-0 items-center justify-center ${box} ${TINT_CLASSES[tint]} ${className}`}
      aria-hidden="true"
    >
      <Icon className={`relative z-10 ${icon}`} strokeWidth={2.1} />
    </span>
  );
}
