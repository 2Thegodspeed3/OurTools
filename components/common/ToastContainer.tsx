'use client';

import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '@/components/providers/AppProvider';

export function ToastContainer() {
  const { toasts, dismissToast } = useApp();

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-4 left-4 right-4 z-[100] flex flex-col gap-2 sm:bottom-5 sm:left-auto sm:right-5 sm:max-w-sm"
    >
      <AnimatePresence>
        {toasts.map((item) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto flex items-center gap-2.5 rounded-xl border border-[#262230] bg-[#111018]/92 px-3.5 py-2.5 text-sm text-[#F5F5F7] shadow-[0_18px_45px_-12px_rgba(0,0,0,0.85),0_0_24px_-12px_rgba(139,92,246,0.3)] backdrop-blur-xl"
          >
            {item.variant === 'success' && (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            )}
            {item.variant === 'error' && (
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
            )}
            {item.variant === 'info' && <Info className="h-4 w-4 shrink-0 text-[#A78BFA]" />}
            <span className="flex-1 leading-snug">{item.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(item.id)}
              aria-label="Dismiss notification"
              className="rounded p-0.5 text-[#92909F] transition-colors hover:text-[#F5F5F7]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
