import React from 'react';
import { AlertCircle, Check, Info, RotateCcw, X } from 'lucide-react';

export type ToastKind = 'success' | 'error' | 'info';

export interface ToastItem {
  id: number;
  message: string;
  kind: ToastKind;
  actionLabel?: string;
  onAction?: () => void;
}

interface ToastBannerProps {
  toasts: ToastItem[];
  onDismiss: (id: number) => void;
}

export const ToastBanner: React.FC<ToastBannerProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div
      className="no-print fixed bottom-5 right-5 z-50 flex flex-col gap-2 w-[calc(100vw-2.5rem)] max-w-sm pointer-events-none"
      role="status"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const containerClass =
          toast.kind === 'success'
            ? 'border-emerald-700/40 bg-emerald-50 text-emerald-950'
            : toast.kind === 'error'
            ? 'border-red-700/40 bg-red-50 text-red-950'
            : 'border-slate-300 bg-white text-slate-900';

        const icon =
          toast.kind === 'success' ? (
            <Check className="h-4 w-4 text-emerald-800 shrink-0 mt-0.5" />
          ) : toast.kind === 'error' ? (
            <AlertCircle className="h-4 w-4 text-red-800 shrink-0 mt-0.5" />
          ) : (
            <Info className="h-4 w-4 text-slate-600 shrink-0 mt-0.5" />
          );

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 shadow-sm text-xs ${containerClass}`}
          >
            {icon}
            <div className="flex-1 min-w-0 leading-snug font-medium">
              {toast.message}
              {toast.actionLabel && toast.onAction && (
                <button
                  type="button"
                  onClick={() => {
                    toast.onAction?.();
                    onDismiss(toast.id);
                  }}
                  className="mt-1.5 inline-flex items-center gap-1 rounded border border-current/25 bg-white/80 px-2 py-0.5 text-[11px] font-semibold hover:bg-white transition-colors whitespace-nowrap"
                >
                  <RotateCcw className="h-3 w-3" />
                  {toast.actionLabel}
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Cerrar notificación"
              className="rounded p-0.5 opacity-60 hover:opacity-100 transition-opacity shrink-0"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
