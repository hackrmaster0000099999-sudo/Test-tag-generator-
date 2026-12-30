import { Check } from 'lucide-react';

interface ToastProps {
  message: string | null;
}

export function Toast({ message }: ToastProps) {
  if (!message) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4"
    >
      <div className="glass-surface-strong inline-flex items-center gap-2.5 rounded-2xl px-4 py-3 text-sm font-medium text-slate-900">
        <span
          className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white"
          aria-hidden="true"
        >
          <Check className="h-3 w-3" strokeWidth={2.6} />
        </span>
        <span>{message}</span>
      </div>
    </div>
  );
}
