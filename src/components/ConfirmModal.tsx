import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  title,
  description,
  confirmLabel,
  onConfirm,
  onCancel,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-[#E6E4DD] bg-white p-5 shadow-xl dark:border-[#2C3532] dark:bg-[#181C1B]">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F8ECEA] text-[#A63D34] dark:bg-[#311F1D] dark:text-[#E5988D]">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-[#1A1E1D] dark:text-[#F2F1EC]">
              {title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg p-1 text-[#747B78] hover:bg-[#F6F5F1] dark:text-[#8C9590] dark:hover:bg-[#222826]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[#5C6360] dark:text-[#9CA39F]">
          {description}
        </p>

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-[#E6E4DD] bg-white px-4 py-2 text-xs font-semibold text-[#3A413E] hover:bg-[#F6F5F1] dark:border-[#323B38] dark:bg-[#1E2422] dark:text-[#D5DBD8] dark:hover:bg-[#262E2B]"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-xl bg-[#A63D34] px-4 py-2 text-xs font-semibold text-white hover:bg-[#8C332B] dark:bg-[#B84A40] dark:hover:bg-[#C9584E]"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
