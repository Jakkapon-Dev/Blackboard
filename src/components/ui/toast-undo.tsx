'use client';

import React, { useEffect, useState } from 'react';
import { RotateCcw, X, CheckCircle2 } from 'lucide-react';

export interface UndoToastData {
  id: string;
  message: string;
  onUndo: () => void;
  durationMs?: number;
}

interface ToastUndoProps {
  toast: UndoToastData | null;
  onClose: () => void;
}

export function ToastUndo({ toast, onClose }: ToastUndoProps) {
  const [timeLeft, setTimeLeft] = useState(5);

  useEffect(() => {
    if (!toast) return;

    setTimeLeft(5);
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          onClose();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [toast, onClose]);

  if (!toast) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-5 duration-200">
      <div className="bg-slate-900 border border-slate-700 shadow-2xl rounded-2xl p-4 flex items-center gap-4 text-xs text-slate-100 min-w-[320px]">
        <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
          <CheckCircle2 className="w-4 h-4" />
        </div>

        <div className="flex-1 min-w-0">
          <p className="font-medium text-slate-200 truncate">{toast.message}</p>
          <p className="text-[10px] text-slate-400">Reversible for {timeLeft}s</p>
        </div>

        <button
          onClick={() => {
            toast.onUndo();
            onClose();
          }}
          className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Undo</span>
        </button>

        <button
          onClick={onClose}
          className="p-1 text-slate-400 hover:text-white rounded-md"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
