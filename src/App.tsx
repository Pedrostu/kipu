import { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, ChevronDown, Lock } from 'lucide-react';
import { HeaderBar, type AppTab } from './components/HeaderBar';
import { StatementUploader } from './components/StatementUploader';
import { KpiCards } from './components/KpiCards';
import {
  AnalysisPanel,
  type AnalysisViewKey,
} from './components/AnalysisPanel';
import { MasterTransactionsTable } from './components/MasterTransactionsTable';
import { HistorySection } from './components/HistorySection';
import { RulesManagerModal } from './components/RulesManagerModal';
import { ConfirmModal } from './components/ConfirmModal';
import { Toast, type ToastState } from './components/Toast';
import { buildSampleDataset } from './data/sampleData';
import {
  computeCategoryBreakdown,
  computeGastosHormigaSummary,
  computeKpiDeltas,
  computeKpis,
  computeMerchantRankings,
  computeMonthlyEvolution,
  computeTransferBreakdown,
  computeWeekdayFlow,
  deduplicateRawTransactions,
  detectRecurringPayments,
  formatMonthLabel,
  formatShortMonthLabel,
  getAvailableMonths,
  getPreviousMonthKey,
} from './engine/analytics';
import { CATEGORIES, categorizeAllTransactions } from './engine/categorizer';
import { parseStatementFile } from './parsers';
import {
  clearPersistedState,
  createEmptyState,
  exportBackupJson,
  importBackupJson,
  loadPersistedState,
  savePersistedState,
} from './storage/localStorage';
import type {
  AccountType,
  CategoryId,
  PersistedAppState,
  StatementSource,
  StoredRawTransaction,
  Transaction,
} from './types/finance';

const ACCOUNT_LABELS: Record<AccountType, string> = {
  cuenta_corriente: 'Cuenta Corriente',
  cuenta_vista: 'Cuenta Vista / RUT',
  tarjeta_credito: 'Tarjeta de Crédito',
  otra: 'Otra Cuenta',
};

const THEME_STORAGE_KEY = 'kipu_theme_v1';

export function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
    } catch {
      return false;
    }
  });
  const [state, setState] = useState<PersistedAppState>(() =>
    loadPersistedState()
  );
  const [activeTab, setActiveTab] = useState<AppTab>('resumen');
  const [selectedPeriod, setSelectedPeriod] = useState<string>('latest');
  const [selectedAnalysisView, setSelectedAnalysisView] =
    useState<AnalysisViewKey>('categories');
  const [includeTransfersInCategories, setIncludeTransfersInCategories] =
    useState<boolean>(true);
  const [isParsing, setIsParsing] = useState(false);

  // Table filters
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [accountFilter, setAccountFilter] = useState('all');

  // Modals & toast
  const [rulesOpen, setRulesOpen] = useState(false);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (next: Omit<ToastState, 'id'>, durationMs = 5500) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    const id = Date.now();
    setToast({ ...next, id });
    toastTimerRef.current = window.setTimeout(() => {
      setToast((curr) => (curr?.id === id ? null : curr));
    }, durationMs);
  };

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [isDark]);

  useEffect(() => {
    savePersistedState(state);
  }, [state]);

  const allTransactions = useMemo(
    () =>
      categorizeAllTransactions(
        state.rawTransactions,
        state.userRules,
        state.manualOverrides
      ),
    [state.rawTransactions, state.userRules, state.manualOverrides]
  );

  const availableMonths = useMemo(
    () => getAvailableMonths(allTransactions),
    [allTransactions]
  );

  // Resolve active period key ('all' or specific YYYY-MM)
  const resolvedPeriod = useMemo(() => {
    if (availableMonths.length === 0) return 'all';
    if (selectedPeriod === 'all') return 'all';
    if (selectedPeriod === 'latest' || !availableMonths.includes(selectedPeriod)) {
      return availableMonths[0];
    }
    return selectedPeriod;
  }, [availableMonths, selectedPeriod]);

  const periodTransactions = useMemo(() => {
    if (resolvedPeriod === 'all') return allTransactions;
    return allTransactions.filter((t) => t.date.startsWith(resolvedPeriod));
  }, [allTransactions, resolvedPeriod]);

  // Previous month KPIs for MoM variation badges
  const previousMonthKey = useMemo(() => {
    if (resolvedPeriod === 'all') return null;
    return getPreviousMonthKey(resolvedPeriod, availableMonths);
  }, [resolvedPeriod, availableMonths]);

  const kpis = useMemo(
    () => computeKpis(periodTransactions),
    [periodTransactions]
  );

  const previousMonthKpis = useMemo(() => {
    if (!previousMonthKey) return null;
    const prevTxs = allTransactions.filter((t) =>
      t.date.startsWith(previousMonthKey)
    );
    return prevTxs.length > 0 ? computeKpis(prevTxs) : null;
  }, [allTransactions, previousMonthKey]);

  const kpiDeltas = useMemo(
    () => computeKpiDeltas(kpis, previousMonthKpis, previousMonthKey),
    [kpis, previousMonthKpis, previousMonthKey]
  );

  const categoryBreakdown = useMemo(
    () =>
      computeCategoryBreakdown(periodTransactions, {
        includeTransfers: includeTransfersInCategories,
      }),
    [periodTransactions, includeTransfersInCategories]
  );

  const hormigaSummary = useMemo(
    () => computeGastosHormigaSummary(periodTransactions),
    [periodTransactions]
  );
  const merchantRankings = useMemo(
    () => computeMerchantRankings(periodTransactions),
    [periodTransactions]
  );
  const transferBreakdown = useMemo(
    () => computeTransferBreakdown(periodTransactions),
    [periodTransactions]
  );
  const recurringSummary = useMemo(
    () => detectRecurringPayments(periodTransactions),
    [periodTransactions]
  );
  const weekdayFlow = useMemo(
    () => computeWeekdayFlow(periodTransactions),
    [periodTransactions]
  );
  const monthlyEvolution = useMemo(
    () => computeMonthlyEvolution(allTransactions),
    [allTransactions]
  );

  const handleLoadSample = () => {
    const sample = buildSampleDataset();
    setState((prev) => ({
      ...prev,
      statements: sample.statements,
      rawTransactions: sample.rawTransactions,
    }));
    setSelectedPeriod('latest');
    setSearchQuery('');
    setCategoryFilter('all');
    setTypeFilter('all');
    setAccountFilter('all');
    setActiveTab('resumen');
    showToast({
      tone: 'success',
      message: `Datos de ejemplo cargados: 3 meses de historial (${sample.rawTransactions.length} movimientos en ${sample.statements.length} cartolas).`,
    });
  };

  const handleFilesSelected = async (files: File[]) => {
    if (files.length === 0) return;
    setIsParsing(true);

    try {
      const addedStatements: StatementSource[] = [];
      let runningRaw: StoredRawTransaction[] = [...state.rawTransactions];
      let totalAdded = 0;
      let totalDuplicates = 0;

      for (const file of files) {
        const parsed = await parseStatementFile(file);
        const stmtId = `stmt-${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 7)}`;

        const { uniqueToAdd, duplicatesSkipped } = deduplicateRawTransactions(
          runningRaw,
          parsed.transactions,
          stmtId
        );

        totalAdded += uniqueToAdd.length;
        totalDuplicates += duplicatesSkipped;

        if (uniqueToAdd.length > 0) {
          runningRaw = [...runningRaw, ...uniqueToAdd];
          const baseLabel = ACCOUNT_LABELS[parsed.accountType] ?? 'Cuenta';
          const monthSuffix = parsed.periodEnd
            ? ` · ${formatShortMonthLabel(parsed.periodEnd.slice(0, 7))}`
            : '';

          addedStatements.push({
            id: stmtId,
            label: `${baseLabel}${monthSuffix}`,
            accountType: parsed.accountType,
            bankName: parsed.bankName,
            fileName: file.name,
            periodStart: parsed.periodStart,
            periodEnd: parsed.periodEnd,
            uploadedAt: new Date().toISOString(),
            transactionCount: uniqueToAdd.length,
          });
        }
      }

      if (addedStatements.length > 0) {
        setState((prev) => ({
          ...prev,
          statements: [...prev.statements, ...addedStatements],
          rawTransactions: runningRaw,
        }));
        setSelectedPeriod('latest');
      }

      if (totalAdded === 0 && totalDuplicates > 0) {
        showToast({
          tone: 'info',
          message: `No se agregaron movimientos nuevos (${totalDuplicates} duplicado${
            totalDuplicates === 1 ? '' : 's'
          } omitido${totalDuplicates === 1 ? '' : 's'}).`,
        });
      } else if (addedStatements.length === 1) {
        const stmt = addedStatements[0];
        const periodLabel = stmt.periodEnd
          ? formatMonthLabel(stmt.periodEnd.slice(0, 7))
          : 'Período detectado';
        const dupSuffix =
          totalDuplicates > 0
            ? ` (${totalDuplicates} duplicado${
                totalDuplicates === 1 ? '' : 's'
              } omitido${totalDuplicates === 1 ? '' : 's'})`
            : '';
        showToast({
          tone: 'success',
          message: `${stmt.bankName} · ${periodLabel} · ${totalAdded} movimiento${
            totalAdded === 1 ? '' : 's'
          } importado${totalAdded === 1 ? '' : 's'}${dupSuffix}.`,
        });
      } else {
        const dupSuffix =
          totalDuplicates > 0
            ? ` (${totalDuplicates} duplicado${
                totalDuplicates === 1 ? '' : 's'
              } omitido${totalDuplicates === 1 ? '' : 's'})`
            : '';
        showToast({
          tone: 'success',
          message: `${addedStatements.length} cartolas procesadas · ${totalAdded} movimiento${
            totalAdded === 1 ? '' : 's'
          } importado${totalAdded === 1 ? '' : 's'}${dupSuffix}.`,
        });
      }
    } catch (err) {
      showToast({
        tone: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'Ocurrió un error al leer el archivo.',
      });
    } finally {
      setIsParsing(false);
    }
  };

  const handleRemoveStatement = (statementId: string) => {
    setState((prev) => ({
      ...prev,
      statements: prev.statements.filter((s) => s.id !== statementId),
      rawTransactions: prev.rawTransactions.filter(
        (t) => t.statementId !== statementId
      ),
    }));
    showToast({ tone: 'info', message: 'Cartola eliminada del historial.' });
  };

  const handleUpdateAccountType = (
    statementId: string,
    accountType: AccountType
  ) => {
    setState((prev) => ({
      ...prev,
      statements: prev.statements.map((s) => {
        if (s.id !== statementId) return s;
        const monthSuffix = s.periodEnd
          ? ` · ${formatShortMonthLabel(s.periodEnd.slice(0, 7))}`
          : '';
        return {
          ...s,
          accountType,
          label: `${ACCOUNT_LABELS[accountType]}${monthSuffix}`,
        };
      }),
    }));
  };

  const handleRecategorize = (tx: Transaction, newCategory: CategoryId) => {
    const prevRules = state.userRules;
    const prevOverrides = state.manualOverrides;
    const merchantKey = tx.normalizedMerchant;

    const sameMerchantCount = allTransactions.filter(
      (t) => t.normalizedMerchant === merchantKey
    ).length;

    const nextRules = {
      ...prevRules,
      [merchantKey]: newCategory,
    };
    const nextOverrides = { ...prevOverrides };
    delete nextOverrides[tx.id];

    setState((prev) => ({
      ...prev,
      userRules: nextRules,
      manualOverrides: nextOverrides,
    }));

    const catLabel = CATEGORIES[newCategory].label;
    showToast(
      {
        tone: 'success',
        message: `Regla guardada: "${tx.merchant}" → ${catLabel} (${sameMerchantCount} mov. actualizado${
          sameMerchantCount === 1 ? '' : 's'
        }).`,
        actions: [
          ...(sameMerchantCount > 1
            ? [
                {
                  label: 'Solo este movimiento',
                  variant: 'primary' as const,
                  onClick: () => {
                    setState((prev) => ({
                      ...prev,
                      userRules: prevRules,
                      manualOverrides: {
                        ...prevOverrides,
                        [tx.id]: newCategory,
                      },
                    }));
                    setToast(null);
                  },
                },
              ]
            : []),
          {
            label: 'Deshacer',
            variant: 'secondary',
            onClick: () => {
              setState((prev) => ({
                ...prev,
                userRules: prevRules,
                manualOverrides: prevOverrides,
              }));
              setToast(null);
            },
          },
        ],
      },
      7500
    );
  };

  const handleExportJson = () => {
    exportBackupJson(state);
    showToast({
      tone: 'success',
      message: 'Respaldo kipu (.json) descargado correctamente.',
    });
  };

  const handleImportJson = async (file: File) => {
    try {
      const imported = await importBackupJson(file);
      setState(imported);
      setSelectedPeriod('latest');
      showToast({
        tone: 'success',
        message: `Respaldo importado (${imported.statements.length} cartola${
          imported.statements.length === 1 ? '' : 's'
        }, ${Object.keys(imported.userRules).length} regla${
          Object.keys(imported.userRules).length === 1 ? '' : 's'
        }).`,
      });
    } catch (err) {
      showToast({
        tone: 'error',
        message:
          err instanceof Error ? err.message : 'No se pudo importar el JSON.',
      });
    }
  };

  const handleConfirmClearAll = () => {
    clearPersistedState();
    setState(createEmptyState());
    setSelectedPeriod('latest');
    setSearchQuery('');
    setCategoryFilter('all');
    setTypeFilter('all');
    setAccountFilter('all');
    setActiveTab('resumen');
    setConfirmClearOpen(false);
    showToast({
      tone: 'info',
      message: 'Todos tus datos y reglas locales fueron eliminados.',
    });
  };

  const jumpToMovimientos = (opts: {
    category?: string;
    type?: string;
    search?: string;
  }) => {
    if (opts.category !== undefined) {
      setCategoryFilter(opts.category);
      setTypeFilter(opts.type ?? 'all');
    } else if (opts.type !== undefined) {
      setCategoryFilter('all');
      setTypeFilter(opts.type);
    }
    if (opts.search !== undefined) {
      setSearchQuery(opts.search);
    }
    setActiveTab('movimientos');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const rulesCount = Object.keys(state.userRules).length;
  const hasData = state.rawTransactions.length > 0;

  return (
    <div className="flex min-h-screen flex-col bg-[#F3EBDF] text-[#1F2D28] dark:bg-[#111513] dark:text-[#F2EFE8]">
      <HeaderBar
        activeTab={activeTab}
        hasData={hasData}
        isParsing={isParsing}
        isDark={isDark}
        rulesCount={rulesCount}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        onTabChange={setActiveTab}
        onUploadFiles={handleFilesSelected}
        onLoadSample={handleLoadSample}
        onOpenRules={() => setRulesOpen(true)}
        onExportJson={handleExportJson}
        onImportJson={handleImportJson}
        onRequestClear={() => setConfirmClearOpen(true)}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-5 pb-24 sm:px-6 md:pb-12">
        {!hasData ? (
          <StatementUploader
            isParsing={isParsing}
            onFilesSelected={handleFilesSelected}
            onLoadSample={handleLoadSample}
          />
        ) : (
          <div className="space-y-5">
            {/* Global Period Bar (Resumen & Movimientos) */}
            {activeTab !== 'historico' && (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-xl font-bold tracking-tight text-[#1A1E1D] dark:text-[#F2F1EC]">
                    {activeTab === 'resumen'
                      ? resolvedPeriod === 'all'
                        ? 'Resumen histórico'
                        : formatMonthLabel(resolvedPeriod)
                      : 'Registro de movimientos'}
                  </h1>
                  <p className="text-xs text-[#646B68] dark:text-[#969E9A]">
                    <span className="font-num font-semibold text-[#3A413E] dark:text-[#D5DBD8]">
                      {periodTransactions.length}
                    </span>{' '}
                    movimientos en el período seleccionado
                  </p>
                </div>

                {/* Period Selector */}
                <div className="relative flex items-center">
                  <Calendar className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#2E6F5F] dark:text-[#7BBFA6]" />
                  <select
                    aria-label="Seleccionar período"
                    value={resolvedPeriod}
                    onChange={(e) => setSelectedPeriod(e.target.value)}
                    className="h-10 appearance-none rounded-2xl border border-[#DCDCC8] bg-[#FFFDF9] py-0 pr-9 pl-9 text-xs leading-normal font-semibold text-[#1F2D28] shadow-2xs transition hover:border-[#2E6F5F] focus:border-[#2E6F5F] focus:outline-none dark:border-[#323B38] dark:bg-[#181C1B] dark:text-[#F2EFE8] dark:hover:border-[#7BBFA6] dark:focus:border-[#7BBFA6]"
                  >
                    {availableMonths.map((ym) => (
                      <option
                        key={ym}
                        value={ym}
                        className="bg-white text-[#1A1E1D] dark:bg-[#1B201F] dark:text-[#F2F1EC]"
                      >
                        {formatMonthLabel(ym)}
                      </option>
                    ))}
                    <option
                      value="all"
                      className="bg-white text-[#1A1E1D] dark:bg-[#1B201F] dark:text-[#F2F1EC]"
                    >
                      Todo el historial
                    </option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#5C6360] dark:text-[#969E9A]" />
                </div>
              </div>
            )}

            {/* TAB 1: RESUMEN */}
            {activeTab === 'resumen' && (
              <div className="space-y-5">
                <KpiCards
                  kpis={kpis}
                  deltas={kpiDeltas}
                  onFilterCategory={(cat) =>
                    jumpToMovimientos({ category: cat, search: '' })
                  }
                  onFilterType={(type) =>
                    jumpToMovimientos({ type, search: '' })
                  }
                />

                <AnalysisPanel
                  isDark={isDark}
                  selectedView={selectedAnalysisView}
                  onChangeView={setSelectedAnalysisView}
                  includeTransfersInCategories={includeTransfersInCategories}
                  onToggleIncludeTransfers={setIncludeTransfersInCategories}
                  breakdown={categoryBreakdown}
                  hormiga={hormigaSummary}
                  topBySpend={merchantRankings.topBySpend}
                  topByFrequency={merchantRankings.topByFrequency}
                  transfers={transferBreakdown}
                  recurring={recurringSummary}
                  weekdayFlow={weekdayFlow}
                  onSelectCategory={(cat) =>
                    jumpToMovimientos({ category: cat, search: '' })
                  }
                  onFilterSearch={(text) =>
                    jumpToMovimientos({ category: 'all', search: text })
                  }
                />
              </div>
            )}

            {/* TAB 2: MOVIMIENTOS */}
            {activeTab === 'movimientos' && (
              <MasterTransactionsTable
                transactions={periodTransactions}
                statements={state.statements}
                searchQuery={searchQuery}
                categoryFilter={categoryFilter}
                typeFilter={typeFilter}
                accountFilter={accountFilter}
                onSearchChange={setSearchQuery}
                onCategoryFilterChange={setCategoryFilter}
                onTypeFilterChange={setTypeFilter}
                onAccountFilterChange={setAccountFilter}
                onRecategorize={handleRecategorize}
              />
            )}

            {/* TAB 3: HISTÓRICO */}
            {activeTab === 'historico' && (
              <HistorySection
                isDark={isDark}
                allTransactions={allTransactions}
                evolution={monthlyEvolution}
                availableMonths={availableMonths}
                statements={state.statements}
                onUploadFiles={handleFilesSelected}
                onRemoveStatement={handleRemoveStatement}
                onUpdateAccountType={handleUpdateAccountType}
              />
            )}
          </div>
        )}
      </main>

      {/* Discreet Footer with Privacy Note */}
      <footer className="hidden border-t border-[#DCDCC8] bg-[#F3EBDF] py-4 md:block dark:border-[#242C29] dark:bg-[#111513]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 text-[11px] text-[#66726C] dark:text-[#7E8782]">
          <span className="font-display font-bold text-[#2E6F5F] dark:text-[#7BBFA6]">
            Kipu
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Lock className="h-3 w-3 text-[#2E6F5F] dark:text-[#7BBFA6]" />
            Procesamiento 100% local en tu navegador · Tus datos y cartolas nunca se envían a un servidor
          </span>
        </div>
      </footer>

      <RulesManagerModal
        isOpen={rulesOpen}
        userRules={state.userRules}
        onClose={() => setRulesOpen(false)}
        onDeleteRule={(key) => {
          setState((prev) => {
            const next = { ...prev.userRules };
            delete next[key];
            return { ...prev, userRules: next };
          });
        }}
        onUpdateRule={(key, cat) => {
          setState((prev) => ({
            ...prev,
            userRules: { ...prev.userRules, [key]: cat },
          }));
        }}
      />

      <ConfirmModal
        isOpen={confirmClearOpen}
        title="Borrar todos mis datos"
        description="Se eliminarán todas las cartolas cargadas, tu historial de movimientos y tus reglas personalizadas guardadas en este navegador. Esta acción no se puede deshacer."
        confirmLabel="Sí, borrar todo"
        onConfirm={handleConfirmClearAll}
        onCancel={() => setConfirmClearOpen(false)}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}

export default App;
