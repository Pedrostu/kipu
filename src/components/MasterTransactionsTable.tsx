import React, { useMemo, useState } from 'react';
import { ArrowUpDown, Check, ChevronDown, FilterX, Search } from 'lucide-react';
import { CATEGORIES, CATEGORY_LIST } from '../engine/categorizer';
import { formatClp, formatShortDate } from '../parsers/utils';
import type {
  AccountType,
  CategoryId,
  StatementSource,
  Transaction,
} from '../types/finance';

interface MasterTransactionsTableProps {
  transactions: Transaction[];
  statements: StatementSource[];
  searchQuery: string;
  categoryFilter: string;
  typeFilter: string;
  accountFilter: string;
  onSearchChange: (value: string) => void;
  onCategoryFilterChange: (value: string) => void;
  onTypeFilterChange: (value: string) => void;
  onAccountFilterChange: (value: string) => void;
  onRecategorize: (tx: Transaction, newCategory: CategoryId) => void;
}

type SortKey = 'date' | 'merchant' | 'amount';

const ACCOUNT_SHORT_LABELS: Record<AccountType, string> = {
  cuenta_corriente: 'Cta. Corriente',
  cuenta_vista: 'Cta. Vista',
  tarjeta_credito: 'T. Crédito',
  otra: 'Otra',
};

export const MasterTransactionsTable: React.FC<
  MasterTransactionsTableProps
> = ({
  transactions,
  statements,
  searchQuery,
  categoryFilter,
  typeFilter,
  accountFilter,
  onSearchChange,
  onCategoryFilterChange,
  onTypeFilterChange,
  onAccountFilterChange,
  onRecategorize,
}) => {
  const [sortKey, setSortKey] = useState<SortKey>('date');
  const [sortAsc, setSortAsc] = useState(false);

  const statementMap = useMemo(() => {
    const map = new Map<string, StatementSource>();
    for (const s of statements) map.set(s.id, s);
    return map;
  }, [statements]);

  const availableAccountTypes = useMemo(() => {
    const set = new Set<AccountType>();
    for (const tx of transactions) {
      const st = statementMap.get(tx.statementId);
      if (st) set.add(st.accountType);
    }
    return Array.from(set);
  }, [transactions, statementMap]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return transactions
      .filter((tx) => {
        if (categoryFilter !== 'all' && tx.category !== categoryFilter) {
          return false;
        }
        if (accountFilter !== 'all') {
          const st = statementMap.get(tx.statementId);
          if (!st || st.accountType !== accountFilter) return false;
        }
        if (typeFilter === 'cargo' && tx.type !== 'cargo') return false;
        if (typeFilter === 'abono' && tx.type !== 'abono') return false;
        if (
          typeFilter === 'transferencia' &&
          tx.category !== 'transferencias_terceros'
        ) {
          return false;
        }
        if (
          typeFilter === 'interno' &&
          tx.category !== 'movimientos_internos'
        ) {
          return false;
        }
        if (q) {
          const hay = `${tx.merchant} ${tx.rawDescription} ${tx.recipient ?? ''} ${
            tx.branch ?? ''
          } ${tx.amount}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        let cmp = 0;
        if (sortKey === 'date') {
          cmp = a.date.localeCompare(b.date);
        } else if (sortKey === 'merchant') {
          cmp = a.merchant.localeCompare(b.merchant);
        } else {
          cmp = a.amount - b.amount;
        }
        return sortAsc ? cmp : -cmp;
      });
  }, [
    transactions,
    statementMap,
    searchQuery,
    categoryFilter,
    typeFilter,
    accountFilter,
    sortKey,
    sortAsc,
  ]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc((prev) => !prev);
    } else {
      setSortKey(key);
      setSortAsc(key === 'merchant');
    }
  };

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    categoryFilter !== 'all' ||
    typeFilter !== 'all' ||
    accountFilter !== 'all';

  const showAccountColumn = availableAccountTypes.length > 1;

  return (
    <section
      id="tabla-maestra"
      className="rounded-3xl border border-[#DCDCC8] bg-[#FFFDF9] p-4 shadow-2xs sm:p-6 dark:border-[#283A34] dark:bg-[#182420]"
    >
      {/* Header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-[#1A1E1D] dark:text-[#F2F1EC]">
            Movimientos{' '}
            <span className="font-num text-sm font-semibold text-[#646B68] dark:text-[#969E9A]">
              ({filtered.length}
              {filtered.length !== transactions.length
                ? ` / ${transactions.length}`
                : ''}
              )
            </span>
          </h2>
          <p className="text-xs text-[#646B68] dark:text-[#969E9A]">
            Al cambiar una categoría se guarda una regla local para movimientos iguales y futuros
          </p>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={() => {
              onSearchChange('');
              onCategoryFilterChange('all');
              onTypeFilterChange('all');
              onAccountFilterChange('all');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] px-3 py-1.5 text-xs font-semibold text-[#3A413E] transition hover:bg-[#EFECE6] dark:border-[#323B38] dark:bg-[#1E2422] dark:text-[#D5DBD8] dark:hover:bg-[#262E2B]"
          >
            <FilterX className="h-3.5 w-3.5" />
            Limpiar filtros
          </button>
        )}
      </div>

      {/* Filters Toolbar */}
      <div className="mb-4 flex flex-col gap-2.5 lg:flex-row lg:items-center">
        <div className="flex h-10 shrink-0 items-center gap-2 rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] px-3 focus-within:border-[#143D32] focus-within:bg-white lg:flex-1 dark:border-[#2F3835] dark:bg-[#1D2221] dark:focus-within:border-[#3A8F73] dark:focus-within:bg-[#222826]">
          <Search className="h-4 w-4 shrink-0 text-[#8A918E] dark:text-[#6E7773]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar comercio, glosa, destinatario o monto..."
            className="h-full w-full min-w-0 bg-transparent text-xs leading-normal text-[#1A1E1D] placeholder:text-[#8A918E] focus:outline-none dark:text-[#F2F1EC] dark:placeholder:text-[#6E7773]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5 lg:flex-nowrap">
          <div className="relative flex flex-1 items-center lg:flex-none">
            <select
              value={categoryFilter}
              aria-label="Filtrar por categoría"
              onChange={(e) => onCategoryFilterChange(e.target.value)}
              className="h-10 w-full min-w-fit appearance-none rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] py-0 pr-9 pl-3 text-xs leading-normal whitespace-nowrap text-[#1A1E1D] focus:border-[#143D32] focus:bg-white focus:outline-none dark:border-[#2F3835] dark:bg-[#1D2221] dark:text-[#F2F1EC] dark:focus:border-[#3A8F73]"
            >
              <option
                value="all"
                className="bg-white text-[#1A1E1D] dark:bg-[#1B201F] dark:text-[#F2F1EC]"
              >
                Todas las categorías
              </option>
              {CATEGORY_LIST.map((cat) => (
                <option
                  key={cat.id}
                  value={cat.id}
                  className="bg-white text-[#1A1E1D] dark:bg-[#1B201F] dark:text-[#F2F1EC]"
                >
                  {cat.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-3.5 w-3.5 -translate-y-1/2 text-[#5C6360] dark:text-[#969E9A]" />
          </div>

          <div className="relative flex flex-1 items-center lg:flex-none">
            <select
              value={typeFilter}
              aria-label="Filtrar por tipo"
              onChange={(e) => onTypeFilterChange(e.target.value)}
              className="h-10 w-full min-w-fit appearance-none rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] py-0 pr-9 pl-3 text-xs leading-normal whitespace-nowrap text-[#1A1E1D] focus:border-[#143D32] focus:bg-white focus:outline-none dark:border-[#2F3835] dark:bg-[#1D2221] dark:text-[#F2F1EC] dark:focus:border-[#3A8F73]"
            >
              <option
                value="all"
                className="bg-white text-[#1A1E1D] dark:bg-[#1B201F] dark:text-[#F2F1EC]"
              >
                Todos los tipos
              </option>
              <option
                value="cargo"
                className="bg-white text-[#1A1E1D] dark:bg-[#1B201F] dark:text-[#F2F1EC]"
              >
                Cargos (Gastos)
              </option>
              <option
                value="abono"
                className="bg-white text-[#1A1E1D] dark:bg-[#1B201F] dark:text-[#F2F1EC]"
              >
                Abonos (Ingresos)
              </option>
              <option
                value="transferencia"
                className="bg-white text-[#1A1E1D] dark:bg-[#1B201F] dark:text-[#F2F1EC]"
              >
                Transferencias
              </option>
              <option
                value="interno"
                className="bg-white text-[#1A1E1D] dark:bg-[#1B201F] dark:text-[#F2F1EC]"
              >
                Movimientos internos
              </option>
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-3.5 w-3.5 -translate-y-1/2 text-[#5C6360] dark:text-[#969E9A]" />
          </div>

          {showAccountColumn && (
            <div className="relative flex flex-1 items-center lg:flex-none">
              <select
                value={accountFilter}
                aria-label="Filtrar por cuenta"
                onChange={(e) => onAccountFilterChange(e.target.value)}
                className="h-10 w-full min-w-fit appearance-none rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] py-0 pr-9 pl-3 text-xs leading-normal whitespace-nowrap text-[#1A1E1D] focus:border-[#143D32] focus:bg-white focus:outline-none dark:border-[#2F3835] dark:bg-[#1D2221] dark:text-[#F2F1EC] dark:focus:border-[#3A8F73]"
              >
                <option
                  value="all"
                  className="bg-white text-[#1A1E1D] dark:bg-[#1B201F] dark:text-[#F2F1EC]"
                >
                  Todas las cuentas
                </option>
                {availableAccountTypes.map((type) => (
                  <option
                    key={type}
                    value={type}
                    className="bg-white text-[#1A1E1D] dark:bg-[#1B201F] dark:text-[#F2F1EC]"
                  >
                    {ACCOUNT_SHORT_LABELS[type]}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-3.5 w-3.5 -translate-y-1/2 text-[#5C6360] dark:text-[#969E9A]" />
            </div>
          )}
        </div>
      </div>

      {/* MOBILE VIEW (< md): Compact Card List */}
      <div className="space-y-2 md:hidden">
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#E6E4DD] py-10 text-center text-xs text-[#747B78] dark:border-[#2D3633] dark:text-[#8C9590]">
            No hay movimientos que coincidan con los filtros actuales.
          </div>
        ) : (
          filtered.map((tx) => {
            const catMeta = CATEGORIES[tx.category] ?? CATEGORIES.otros;
            const isInternal = tx.category === 'movimientos_internos';
            const isAbono = tx.type === 'abono';

            return (
              <div
                key={tx.id}
                className={`rounded-2xl border border-[#E6DEC8] bg-[#F7F2EA] p-3 dark:border-[#2D423B] dark:bg-[#20302B] ${
                  isInternal ? 'opacity-60' : ''
                }`}
              >
                {/* Top Row: Merchant + Amount */}
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <p className="truncate text-xs font-bold text-[#1A1E1D] dark:text-[#F2F1EC]">
                        {tx.merchant}
                      </p>
                      {tx.categorySource !== 'rule' && (
                        <span
                          title="Regla personalizada"
                          className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#E6F0EC] text-[#143D32] dark:bg-[#19332A] dark:text-[#86D1B6]"
                        >
                          <Check className="h-2.5 w-2.5" />
                        </span>
                      )}
                    </div>
                  </div>

                  <p
                    className={`font-num shrink-0 text-xs font-bold whitespace-nowrap ${
                      isInternal
                        ? 'text-[#8C918E] line-through dark:text-[#6E7773]'
                        : isAbono
                        ? 'text-[#1E6B52] dark:text-[#86D1B6]'
                        : 'text-[#1A1E1D] dark:text-[#F2F1EC]'
                    }`}
                  >
                    {isAbono ? '+' : '-'}
                    {formatClp(tx.amount)}
                  </p>
                </div>

                {/* Bottom Row: Date + truncated glosa + clickable category pill */}
                <div className="mt-2 flex items-center justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11px] text-[#747B78] dark:text-[#8C9590]">
                      <span className="font-num font-medium text-[#5C6360] dark:text-[#A8AFA9]">
                        {formatShortDate(tx.date).slice(0, 5)}
                      </span>
                      {' · '}
                      <span className="font-mono text-[10px]">
                        {tx.rawDescription}
                      </span>
                    </p>
                  </div>

                  <select
                    value={tx.category}
                    aria-label={`Categoría para ${tx.merchant}`}
                    onChange={(e) =>
                      onRecategorize(tx, e.target.value as CategoryId)
                    }
                    className={`max-w-[130px] shrink-0 cursor-pointer rounded-full border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap focus:outline-none ${catMeta.bgClass} ${catMeta.textClass} ${catMeta.borderClass}`}
                  >
                    {CATEGORY_LIST.map((c) => (
                      <option
                        key={c.id}
                        value={c.id}
                        className="bg-white text-[#1A1E1D] dark:bg-[#1B201F] dark:text-[#F2F1EC]"
                      >
                        {c.shortLabel}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* DESKTOP VIEW (md+): Clean Editorial Table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[#E6E4DD] text-[11px] font-semibold uppercase tracking-wide text-[#747B78] dark:border-[#28302D] dark:text-[#8C9590]">
              <th className="py-2.5 pr-3">
                <button
                  type="button"
                  onClick={() => toggleSort('date')}
                  className="inline-flex items-center gap-1 hover:text-[#1A1E1D] dark:hover:text-[#F2F1EC]"
                >
                  Fecha
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-3 py-2.5">
                <button
                  type="button"
                  onClick={() => toggleSort('merchant')}
                  className="inline-flex items-center gap-1 hover:text-[#1A1E1D] dark:hover:text-[#F2F1EC]"
                >
                  Comercio / Glosa original
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              {showAccountColumn && <th className="px-3 py-2.5">Cuenta</th>}
              <th className="px-3 py-2.5">Categoría</th>
              <th className="py-2.5 pl-3 text-right">
                <button
                  type="button"
                  onClick={() => toggleSort('amount')}
                  className="inline-flex items-center gap-1 hover:text-[#1A1E1D] dark:hover:text-[#F2F1EC]"
                >
                  Monto
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#F0EFEA] dark:divide-[#242C29]">
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={showAccountColumn ? 5 : 4}
                  className="py-10 text-center text-xs text-[#747B78] dark:text-[#8C9590]"
                >
                  No hay movimientos que coincidan con los filtros actuales.
                </td>
              </tr>
            ) : (
              filtered.map((tx) => {
                const catMeta = CATEGORIES[tx.category] ?? CATEGORIES.otros;
                const stmt = statementMap.get(tx.statementId);
                const isInternal = tx.category === 'movimientos_internos';
                const isAbono = tx.type === 'abono';

                return (
                  <tr
                    key={tx.id}
                    className={`transition hover:bg-[#FAF9F6] dark:hover:bg-[#1E2422] ${
                      isInternal ? 'opacity-60' : ''
                    }`}
                  >
                    <td className="font-num py-3 pr-3 whitespace-nowrap text-[#5C6360] dark:text-[#9CA39F]">
                      {formatShortDate(tx.date)}
                    </td>

                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[#1A1E1D] dark:text-[#F2F1EC]">
                          {tx.merchant}
                        </span>
                        {tx.categorySource !== 'rule' && (
                          <span
                            title={
                              tx.categorySource === 'user_rule'
                                ? 'Categorizado por regla aprendida'
                                : 'Ajuste manual puntual'
                            }
                            className="inline-flex items-center gap-0.5 rounded-md bg-[#E6F0EC] px-1.5 py-0.5 text-[10px] font-semibold text-[#143D32] dark:bg-[#19332A] dark:text-[#86D1B6]"
                          >
                            {tx.categorySource === 'user_rule'
                              ? 'Regla'
                              : 'Manual'}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 max-w-sm truncate font-mono text-[11px] text-[#8A918E] dark:text-[#78827D]">
                        {tx.rawDescription}
                        {tx.branch ? ` · ${tx.branch}` : ''}
                      </p>
                    </td>

                    {showAccountColumn && (
                      <td className="px-3 py-3 whitespace-nowrap text-[11px] text-[#646B68] dark:text-[#969E9A]">
                        {stmt
                          ? ACCOUNT_SHORT_LABELS[stmt.accountType]
                          : 'Cuenta'}
                      </td>
                    )}

                    <td className="px-3 py-3 whitespace-nowrap">
                      <select
                        value={tx.category}
                        aria-label={`Categoría para ${tx.merchant}`}
                        onChange={(e) =>
                          onRecategorize(tx, e.target.value as CategoryId)
                        }
                        className={`cursor-pointer rounded-lg border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap focus:outline-none ${catMeta.bgClass} ${catMeta.textClass} ${catMeta.borderClass}`}
                      >
                        {CATEGORY_LIST.map((c) => (
                          <option
                            key={c.id}
                            value={c.id}
                            className="bg-white text-[#1A1E1D] dark:bg-[#1B201F] dark:text-[#F2F1EC]"
                          >
                            {c.shortLabel}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td
                      className={`font-num py-3 pl-3 text-right font-bold whitespace-nowrap ${
                        isInternal
                          ? 'text-[#8C918E] line-through dark:text-[#6E7773]'
                          : isAbono
                          ? 'text-[#1E6B52] dark:text-[#86D1B6]'
                          : 'text-[#1A1E1D] dark:text-[#F2F1EC]'
                      }`}
                    >
                      {isAbono ? '+' : '-'}
                      {formatClp(tx.amount)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
};
