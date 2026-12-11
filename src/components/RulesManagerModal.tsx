import React from 'react';
import { X } from 'lucide-react';
import { CATEGORIES, CATEGORY_LIST } from '../engine/categorizer';
import type { CategoryId, UserRulesMap } from '../types/finance';

interface RulesManagerModalProps {
  isOpen: boolean;
  userRules: UserRulesMap;
  onClose: () => void;
  onDeleteRule: (normalizedMerchant: string) => void;
  onUpdateRule: (normalizedMerchant: string, category: CategoryId) => void;
}

export const RulesManagerModal: React.FC<RulesManagerModalProps> = ({
  isOpen,
  userRules,
  onClose,
  onDeleteRule,
  onUpdateRule,
}) => {
  if (!isOpen) return null;

  const entries = Object.entries(userRules).sort((a, b) =>
    a[0].localeCompare(b[0])
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-2xl border border-[#E6E4DD] bg-white shadow-xl dark:border-[#2C3532] dark:bg-[#181C1B]">
        <div className="flex items-center justify-between border-b border-[#EFECE6] px-5 py-4 dark:border-[#262E2B]">
          <div>
            <h3 className="text-base font-bold text-[#1A1E1D] dark:text-[#F2F1EC]">
              Reglas aprendidas localmente ({entries.length})
            </h3>
            <p className="text-xs text-[#646B68] dark:text-[#969E9A]">
              Se aplican automáticamente a movimientos iguales y futuras cartolas
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#747B78] hover:bg-[#F6F5F1] hover:text-[#1A1E1D] dark:text-[#8C9590] dark:hover:bg-[#222826] dark:hover:text-[#F2F1EC]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {entries.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#E6E4DD] bg-[#FAF9F6] p-8 text-center dark:border-[#2D3633] dark:bg-[#1C2120]">
              <p className="text-sm font-semibold text-[#1A1E1D] dark:text-[#F2F1EC]">
                Aún no tienes reglas personalizadas.
              </p>
              <p className="mt-1 text-xs text-[#646B68] dark:text-[#969E9A]">
                Cambia la categoría de cualquier comercio en la pestaña Movimientos para guardarla aquí.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#F0EFEA] dark:divide-[#242C29]">
              {entries.map(([merchantKey, catId]) => {
                const meta = CATEGORIES[catId] ?? CATEGORIES.otros;
                return (
                  <div
                    key={merchantKey}
                    className="flex flex-wrap items-center justify-between gap-3 py-2.5"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-mono text-xs font-semibold text-[#1A1E1D] dark:text-[#F2F1EC]">
                        {merchantKey}
                      </p>
                      <span
                        className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${meta.bgClass} ${meta.textClass}`}
                      >
                        {meta.label}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={catId}
                        onChange={(e) =>
                          onUpdateRule(merchantKey, e.target.value as CategoryId)
                        }
                        className="rounded-lg border border-[#E6E4DD] bg-white px-2.5 py-1.5 text-xs text-[#1A1E1D] dark:border-[#323B38] dark:bg-[#1E2422] dark:text-[#F2F1EC]"
                      >
                        {CATEGORY_LIST.map((c) => (
                          <option
                            key={c.id}
                            value={c.id}
                            className="bg-white text-[#1A1E1D] dark:bg-[#1B201F] dark:text-[#F2F1EC]"
                          >
                            {c.label}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => onDeleteRule(merchantKey)}
                        className="rounded-lg border border-[#E8CCC7] bg-[#FBF0EE] px-2.5 py-1.5 text-xs font-semibold text-[#A63D34] hover:bg-[#F5E0DC] dark:border-[#5C3934] dark:bg-[#2F1E1C] dark:text-[#E5988D] dark:hover:bg-[#3B2623]"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
