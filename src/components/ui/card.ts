import { cn } from '@/utils/cn';

export function createCard(className?: string): HTMLDivElement {
  const card = document.createElement('div');
  card.className = cn(
    'rounded-xl border border-slate-800 bg-slate-900/80 p-5 shadow-lg shadow-slate-950/40 backdrop-blur-sm',
    className,
  );
  return card;
}
