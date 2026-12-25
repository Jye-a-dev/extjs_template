import { cn } from '@/utils/cn';

export type BadgeTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'bg-slate-800 text-slate-300 border-slate-700',
  info: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  success: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  warning: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  danger: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
};

export function createBadge(
  text: string,
  tone: BadgeTone = 'neutral',
  className?: string,
): HTMLSpanElement {
  const badge = document.createElement('span');
  badge.className = cn(
    'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium',
    TONE_CLASSES[tone],
    className,
  );
  badge.textContent = text;
  return badge;
}
