import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Database,
  Download,
  History,
  LayoutDashboard,
  ListOrdered,
  Loader2,
  Moon,
  Plus,
  Settings,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';

export type AppTab = 'resumen' | 'movimientos' | 'historico';

interface HeaderBarProps {
  activeTab: AppTab;
  hasData: boolean;
  isParsing: boolean;
  isDark: boolean;
  rulesCount: number;
  onToggleTheme: () => void;
  onTabChange: (tab: AppTab) => void;
  onUploadFiles: (files: File[]) => void;
  onLoadSample: () => void;
  onOpenRules: () => void;
  onExportJson: () => void;
  onImportJson: (file: File) => void;
  onRequestClear: () => void;
}

const TABS: Array<{ id: AppTab; label: string; icon: React.ReactNode }> = [
  {
    id: 'resumen',
    label: 'Resumen',
    icon: <LayoutDashboard className="h-4 w-4" />,
  },
  {
    id: 'movimientos',
    label: 'Movimientos',
    icon: <ListOrdered className="h-4 w-4" />,
  },
  {
    id: 'historico',
    label: 'Histórico',
    icon: <History className="h-4 w-4" />,
  },
];

export const HeaderBar: React.FC<HeaderBarProps> = ({
  activeTab,
  hasData,
  isParsing,
  isDark,
  rulesCount,
  onToggleTheme,
  onTabChange,
  onUploadFiles,
  onLoadSample,
  onOpenRules,
  onExportJson,
  onImportJson,
  onRequestClear,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const uploadInputRef = useRef<HTMLInputElement>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const handleStatementFileChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length > 0) {
      onUploadFiles(files);
    }
    e.target.value = '';
  };

  const handleImportChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportJson(file);
    }
    e.target.value = '';
  };

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-[#DCDCC8] bg-[#FFFDF9]/94 backdrop-blur-md dark:border-[#283A34] dark:bg-[#182420]/94">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          {/* Left: Logo + Kipu */}
          <button
            type="button"
            onClick={() => onTabChange('resumen')}
            className="flex items-center gap-2.5 text-left focus:outline-none"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2E6F5F] text-white shadow-2xs dark:bg-[#2E7A6A]">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-5 w-5"
                aria-hidden="true"
              >
                <path
                  d="M4 7.5H20"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <path
                  d="M8 7.5V17.5M12 7.5V14.5M16 7.5V18.5"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                />
                <circle cx="8" cy="13" r="1.8" fill="#E6F0EC" />
                <circle cx="12" cy="11.5" r="1.8" fill="#E6F0EC" />
                <circle cx="16" cy="15" r="1.8" fill="#E6F0EC" />
              </svg>
            </div>
            <span className="font-display text-xl font-extrabold tracking-tight text-[#2E6F5F] dark:text-[#E4EDD6]">
              Kipu
            </span>
          </button>

          {/* Center: Desktop 3-Tab Navigation */}
          {hasData && (
            <nav
              aria-label="Navegación principal"
              className="hidden items-center gap-1 rounded-2xl border border-[#DCDCC8] bg-[#F7F2EA] p-1 md:flex dark:border-[#2A322F] dark:bg-[#111513]"
            >
              {TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onTabChange(tab.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                      isActive
                        ? 'bg-[#FFFDF9] text-[#2E6F5F] shadow-2xs ring-1 ring-[#DCDCC8] dark:bg-[#202624] dark:text-[#7BBFA6] dark:ring-[#323C38]'
                        : 'text-[#5C665E] hover:text-[#1F2D28] dark:text-[#929A96] dark:hover:text-[#F2EFE8]'
                    }`}
                  >
                    {tab.icon}
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          )}

          {/* Right: Primary Upload CTA + Theme Toggle + Options Dropdown */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isParsing}
              onClick={() => uploadInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#2E6F5F] px-3.5 py-2 text-xs font-semibold text-white shadow-2xs transition hover:bg-[#245F53] disabled:opacity-60 dark:bg-[#2E7A6A] dark:hover:bg-[#245F53]"
            >
              {isParsing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Plus className="h-3.5 w-3.5" />
              )}
              <span>{isParsing ? 'Leyendo...' : 'Subir cartola'}</span>
            </button>

            <input
              ref={uploadInputRef}
              type="file"
              multiple
              accept=".pdf,.xlsx,.xls,.csv"
              className="hidden"
              onChange={handleStatementFileChange}
            />

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={
                isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'
              }
              title={isDark ? 'Modo claro' : 'Modo oscuro'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E6E4DD] bg-white text-[#5C6360] transition hover:bg-[#F6F5F1] hover:text-[#1A1E1D] dark:border-[#2B3330] dark:bg-[#1C2120] dark:text-[#B4BCB8] dark:hover:bg-[#242B29] dark:hover:text-[#F2F1EC]"
            >
              {isDark ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            <div ref={menuRef} className="relative">
              <button
                type="button"
                aria-label="Opciones"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((v) => !v)}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#E6E4DD] bg-white px-2.5 text-xs font-semibold text-[#3A413E] transition hover:bg-[#F6F5F1] dark:border-[#2B3330] dark:bg-[#1C2120] dark:text-[#D5DBD8] dark:hover:bg-[#242B29]"
              >
                <Settings className="h-4 w-4 text-[#5C6360] dark:text-[#98A19D]" />
                <span className="hidden sm:inline">Opciones</span>
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-60 origin-top-right rounded-2xl border border-[#E6E4DD] bg-white p-1.5 shadow-lg dark:border-[#2B3330] dark:bg-[#1B201F] dark:shadow-2xl">
                  <button
                    type="button"
                    onClick={() => {
                      onToggleTheme();
                      setMenuOpen(false);
                    }}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium text-[#1A1E1D] transition hover:bg-[#F6F5F1] dark:text-[#E8EBE9] dark:hover:bg-[#242B29]"
                  >
                    <span className="flex items-center gap-2">
                      {isDark ? (
                        <Sun className="h-3.5 w-3.5 text-[#98A19D]" />
                      ) : (
                        <Moon className="h-3.5 w-3.5 text-[#5C6360]" />
                      )}
                      {isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
                    </span>
                  </button>

                  <div className="my-1 border-t border-[#EFECE6] dark:border-[#28302D]" />

                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenRules();
                    }}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium text-[#1A1E1D] transition hover:bg-[#F6F5F1] dark:text-[#E8EBE9] dark:hover:bg-[#242B29]"
                  >
                    <span className="flex items-center gap-2">
                      <BookOpen className="h-3.5 w-3.5 text-[#5C6360] dark:text-[#98A19D]" />
                      Gestionar reglas
                    </span>
                    <span className="font-num rounded-md bg-[#E6F0EC] px-1.5 py-0.5 text-[11px] font-semibold text-[#143D32] dark:bg-[#1C362D] dark:text-[#8AD0B6]">
                      {rulesCount}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onLoadSample();
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#1A1E1D] transition hover:bg-[#F6F5F1] dark:text-[#E8EBE9] dark:hover:bg-[#242B29]"
                  >
                    <Database className="h-3.5 w-3.5 text-[#5C6360] dark:text-[#98A19D]" />
                    Cargar datos de ejemplo
                  </button>

                  <div className="my-1 border-t border-[#EFECE6] dark:border-[#28302D]" />

                  <button
                    type="button"
                    disabled={!hasData && rulesCount === 0}
                    onClick={() => {
                      setMenuOpen(false);
                      onExportJson();
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#1A1E1D] transition hover:bg-[#F6F5F1] disabled:cursor-not-allowed disabled:opacity-40 dark:text-[#E8EBE9] dark:hover:bg-[#242B29]"
                  >
                    <Download className="h-3.5 w-3.5 text-[#5C6360] dark:text-[#98A19D]" />
                    Exportar respaldo (.json)
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      importInputRef.current?.click();
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#1A1E1D] transition hover:bg-[#F6F5F1] dark:text-[#E8EBE9] dark:hover:bg-[#242B29]"
                  >
                    <Upload className="h-3.5 w-3.5 text-[#5C6360] dark:text-[#98A19D]" />
                    Importar respaldo
                  </button>

                  {(hasData || rulesCount > 0) && (
                    <>
                      <div className="my-1 border-t border-[#EFECE6] dark:border-[#28302D]" />
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          onRequestClear();
                        }}
                        className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#A63D34] transition hover:bg-[#FBF0EE] dark:text-[#E68F85] dark:hover:bg-[#2F1E1C]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Borrar datos
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>

            <input
              ref={importInputRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={handleImportChange}
            />
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      {hasData && (
        <nav
          aria-label="Navegación móvil"
          className="fixed right-0 bottom-0 left-0 z-30 w-full border-t border-[#DCDCC8] bg-[#FFFDF9]/95 backdrop-blur-md md:hidden dark:border-[#283A34] dark:bg-[#182420]/95"
        >
          <div className="grid w-full grid-cols-3">
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onTabChange(tab.id)}
                  className={`flex w-full min-w-0 flex-col items-center justify-center gap-1 px-1 py-2.5 text-[11px] font-semibold transition ${
                    isActive
                      ? 'text-[#2E6F5F] dark:text-[#7BBFA6]'
                      : 'text-[#6C7772] dark:text-[#848D89]'
                  }`}
                >
                  <span
                    className={`flex h-7 w-12 items-center justify-center rounded-full transition ${
                      isActive
                        ? 'bg-[#E4EDD6] text-[#2E6F5F] dark:bg-[#1C362D] dark:text-[#7BBFA6]'
                        : ''
                    }`}
                  >
                    {tab.icon}
                  </span>
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </>
  );
};
