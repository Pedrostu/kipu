import React from 'react';
import { CheckCircle2, Info, X } from 'lucide-react';

export interface ToastAction {
  label: string;
  onClick: () => void;
  variant?: 'primary' | 'secondary';
}

export interface ToastState {
  id: number;
  message: string;
  tone?: 'success' | 'info' | 'error';
  actions?: ToastAction[];
}

interface ToastProps {
  toast: ToastState | null;
  onDismiss: () => void;
}

export const Toast: React.FC<ToastProps> = ({ toast, onDismiss }) => {
  if (!toast) return null;

  const isError = toast.tone === 'error';
  const isSuccess = toast.tone === 'success';

  return (
    <div className="fixed right-4 bottom-20 z-50 max-w-md rounded-2xl border border-[#245F53] bg-[#2E6F5F] px-4 py-3 text-white shadow-xl md:bottom-5">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 shrink-0">
          {isSuccess ? (
            <CheckCircle2 className="h-4 w-4 text-[#9FD6C2]" />
          ) : isError ? (
            <Info className="h-4 w-4 text-[#F3B0A7]" />
          ) : (
            <Info className="h-4 w-4 text-[#C7DDD5]" />
          )}
        </div>
        <div className="flex-1 text-xs leading-relaxed text-[#F2F6F4]">
          <p>{toast.message}</p>
          {toast.actions && toast.actions.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {toast.actions.map((act, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={act.onClick}
                  className={
                    act.variant === 'primary'
                      ? 'rounded-lg bg-white px-2.5 py-1 text-[11px] font-semibold text-[#143D32] hover:bg-[#E6F0EC]'
                      : 'rounded-lg bg-[#1F5345] px-2.5 py-1 text-[11px] font-medium text-[#E6F0EC] hover:bg-[#286655]'
                  }
                >
                  {act.label}
                </button>
              ))}
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={onDismiss}
          className="rounded p-0.5 text-[#A5C2B8] hover:bg-[#1F5345] hover:text-white"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};
