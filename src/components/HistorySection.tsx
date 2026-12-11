import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowLeftRight,
  CreditCard,
  FileText,
  Landmark,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  computePeriodComparison,
  formatMonthLabel,
  type MonthlyEvolutionItem,
} from '../engine/analytics';
import { formatClp, formatShortDate } from '../parsers/utils';
import type {
  AccountType,
  StatementSource,
  Transaction,
} from '../types/finance';

interface HistorySectionProps {
  isDark: boolean;
  allTransactions: Transaction[];
  evolution: MonthlyEvolutionItem[];
  availableMonths: string[]; // descending YYYY-MM
  statements: StatementSource[];
  onUploadFiles: (files: File[]) => void;
  onRemoveStatement: (id: string) => void;
  onUpdateAccountType: (id: string, type: AccountType) => void;
}

const ACCOUNT_TYPE_LABELS: Record<AccountType, string> = {
  cuenta_corriente: 'Cuenta Corriente',
  cuenta_vista: 'Cuenta Vista / RUT',
  tarjeta_credito: 'Tarjeta de Crédito',
  otra: 'Otra Cuenta',
};

export const HistorySection: React.FC<HistorySectionProps> = ({
  isDark,
  allTransactions,
  evolution,
  availableMonths,
  statements,
  onUploadFiles,
  onRemoveStatement,
  onUpdateAccountType,
}) => {
  const [chartType, setChartType] = useState<'bar' | 'line'>('bar');
  const [monthA, setMonthA] = useState<string>(availableMonths[0] ?? '');
  const [monthB, setMonthB] = useState<string>(
    availableMonths[1] ?? availableMonths[0] ?? ''
  );
  const uploadRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (availableMonths.length === 0) return;
    if (!availableMonths.includes(monthA)) {
      setMonthA(availableMonths[0]);
    }
    if (!availableMonths.includes(monthB)) {
      setMonthB(availableMonths[1] ?? availableMonths[0]);
    }
  }, [availableMonths, monthA, monthB]);

  const comparison = useMemo(() => {
    if (!monthA || !monthB || availableMonths.length < 2) return null;
    return computePeriodComparison(allTransactions, monthA, monthB);
  }, [allTransactions, monthA, monthB, availableMonths.length]);

  const sortedStatements = useMemo(() => {
    return [...statements].sort((a, b) =>
      (b.periodEnd ?? b.uploadedAt).localeCompare(a.periodEnd ?? a.uploadedAt)
    );
  }, [statements]);

  const tooltipStyle = {
    borderRadius: '12px',
    border: isDark ? '1px solid #2D3633' : '1px solid #E6E4DD',
    backgroundColor: isDark ? '#1D2321' : '#FFFFFF',
    color: isDark ? '#F2F1EC' : '#1A1E1D',
    fontSize: '12px',
    fontFamily: '"JetBrains Mono", monospace',
  };

  return (
    <div className="space-y-5">
      {/* 1. Evolución mensual */}
      <section className="rounded-3xl border border-[#DCDCC8] bg-[#FFFDF9] p-5 shadow-2xs sm:p-6 dark:border-[#283A34] dark:bg-[#182420]">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#1A1E1D] dark:text-[#F2F1EC]">
              Evolución mensual
            </h2>
            <p className="text-xs text-[#646B68] dark:text-[#969E9A]">
              Comparativa continua de ingresos reales, gastos reales y balance neto
            </p>
          </div>

          <div className="inline-flex rounded-xl border border-[#E6E4DD] bg-[#F6F5F1] p-1 dark:border-[#2A322F] dark:bg-[#121615]">
            <button
              type="button"
              onClick={() => setChartType('bar')}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                chartType === 'bar'
                  ? 'bg-white text-[#143D32] shadow-2xs dark:bg-[#222927] dark:text-[#9FD6C2]'
                  : 'text-[#646B68] hover:text-[#1A1E1D] dark:text-[#929A96] dark:hover:text-[#F2F1EC]'
              }`}
            >
              Barras
            </button>
            <button
              type="button"
              onClick={() => setChartType('line')}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                chartType === 'line'
                  ? 'bg-white text-[#143D32] shadow-2xs dark:bg-[#222927] dark:text-[#9FD6C2]'
                  : 'text-[#646B68] hover:text-[#1A1E1D] dark:text-[#929A96] dark:hover:text-[#F2F1EC]'
              }`}
            >
              Líneas
            </button>
          </div>
        </div>

        {evolution.length === 0 ? (
          <p className="py-10 text-center text-xs text-[#747B78] dark:text-[#8C9590]">
            Sube cartolas para comenzar a registrar tu evolución mensual.
          </p>
        ) : (
          <>
            <div className="h-[290px] w-full">
              <ResponsiveContainer width="100%" height={290}>
                {chartType === 'bar' ? (
                  <BarChart
                    data={evolution}
                    margin={{ top: 10, right: 12, left: 4, bottom: 4 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke={isDark ? '#27302C' : '#ECEAE3'}
                    />
                    <XAxis
                      dataKey="shortLabel"
                      tick={{
                        fontSize: 12,
                        fill: isDark ? '#9CA39F' : '#5C6360',
                      }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tickFormatter={(v: number) =>
                        Math.abs(v) >= 1000000
                          ? `$${(v / 1000000).toFixed(1)}M`
                          : Math.abs(v) >= 1000
                          ? `$${Math.round(v / 1000)}k`
                          : `$${v}`
                      }
                      tick={{
                        fontSize: 11,
                        fill: isDark ? '#8C9590' : '#747B78',
                        fontFamily: '"JetBrains Mono", monospace',
                      }}
                      axisLine={false}
                      tickLine={false}
                      width={58}
                    />
                    <Tooltip
                      cursor={{ fill: isDark ? '#202624' : '#F6F5F1' }}
                      formatter={(value, name) => [
                        formatClp(Number(value ?? 0)),
                        String(name),
                      ]}
                      contentStyle={tooltipStyle}
                    />
                    <Legend
                      itemSorter={(item) => {
                        const order = ['Ingresos', 'Gastos', 'Balance'];
                        const idx = order.indexOf(String(item.value ?? ''));
                        return idx === -1 ? 99 : idx;
                      }}
                      wrapperStyle={{
                        fontSize: '12px',
                        color: isDark ? '#B4BCB8' : '#5C6360',
                      }}
                    />
                    <Bar
                      dataKey="ingresos"
                      name="Ingresos"
                      fill="#2E7A6A"
                      radius={[6, 6, 0, 0]}
                      barSize={24}
                    />
                    <Bar
                      dataKey="gastos"
                      name="Gastos"
                      fill="#C98A6B"
                      radius={[6, 6, 0, 0]}
                      barSize={24}
                    />
                    <Bar
                      dataKey="balance"
                      name="Balance"
                      fill="#5DB8B2"
                      radius={[6, 6, 0, 0]}
                      barSize={24}
                    />
                  </BarChart>
                ) : (
                  <LineChart
                    data={evolution}
                    margin={{ top: 10, right: 16, left: 4, bottom: 4 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke={isDark ? '#27302C' : '#ECEAE3'}
                    />
                    <XAxis
                      dataKey="shortLabel"
                      tick={{
                        fontSize: 12,
                        fill: isDark ? '#9CA39F' : '#5C6360',
                      }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tickFormatter={(v: number) =>
                        Math.abs(v) >= 1000000
                          ? `$${(v / 1000000).toFixed(1)}M`
                          : Math.abs(v) >= 1000
                          ? `$${Math.round(v / 1000)}k`
                          : `$${v}`
                      }
                      tick={{
                        fontSize: 11,
                        fill: isDark ? '#8C9590' : '#747B78',
                        fontFamily: '"JetBrains Mono", monospace',
                      }}
                      axisLine={false}
                      tickLine={false}
                      width={58}
                    />
                    <Tooltip
                      formatter={(value, name) => [
                        formatClp(Number(value ?? 0)),
                        String(name),
                      ]}
                      contentStyle={tooltipStyle}
                    />
                    <Legend
                      itemSorter={(item) => {
                        const order = ['Ingresos', 'Gastos', 'Balance'];
                        const idx = order.indexOf(String(item.value ?? ''));
                        return idx === -1 ? 99 : idx;
                      }}
                      wrapperStyle={{ fontSize: '12px' }}
                    />
                    <Line
                      type="monotone"
                      dataKey="ingresos"
                      name="Ingresos"
                      stroke={isDark ? '#2E8B6B' : '#1E6B52'}
                      strokeWidth={2.5}
                      dot={{ r: 4 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="gastos"
                      name="Gastos"
                      stroke={isDark ? '#CC6D60' : '#B85C4F'}
                      strokeWidth={2.5}
                      dot={{ r: 4 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="balance"
                      name="Balance"
                      stroke={isDark ? '#4E8CA3' : '#2B5B6C'}
                      strokeWidth={2.5}
                      dot={{ r: 4 }}
                    />
                  </LineChart>
                )}
              </ResponsiveContainer>
            </div>

            {/* Compact monthly summary strip */}
            <div className="mt-4 overflow-x-auto border-t border-[#EFECE6] pt-4 dark:border-[#262E2B]">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-[11px] font-semibold uppercase tracking-wide text-[#747B78] dark:text-[#8C9590]">
                    <th className="py-1.5 pr-3">Mes</th>
                    <th className="px-3 py-1.5 text-right">Ingresos</th>
                    <th className="px-3 py-1.5 text-right">Gastos</th>
                    <th className="px-3 py-1.5 text-right">Balance</th>
                    <th className="py-1.5 pl-3 text-right">Ahorro</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0EFEA] dark:divide-[#242C29]">
                  {[...evolution].reverse().map((row) => (
                    <tr key={row.month}>
                      <td className="py-2 pr-3 font-semibold text-[#1A1E1D] dark:text-[#F2F1EC]">
                        {row.label}
                      </td>
                      <td className="font-num px-3 py-2 text-right text-[#1E6B52] dark:text-[#86D1B6]">
                        {formatClp(row.ingresos)}
                      </td>
                      <td className="font-num px-3 py-2 text-right text-[#1A1E1D] dark:text-[#E8EBE9]">
                        {formatClp(row.gastos)}
                      </td>
                      <td
                        className={`font-num px-3 py-2 text-right font-semibold ${
                          row.balance >= 0
                            ? 'text-[#143D32] dark:text-[#86D1B6]'
                            : 'text-[#8C3D32] dark:text-[#E5988D]'
                        }`}
                      >
                        {row.balance > 0 ? '+' : ''}
                        {formatClp(row.balance)}
                      </td>
                      <td className="font-num py-2 pl-3 text-right text-[#646B68] dark:text-[#969E9A]">
                        {row.savingsRate !== null
                          ? `${row.savingsRate.toFixed(1)}%`
                          : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      {/* 2. Comparativa de períodos */}
      <section className="rounded-3xl border border-[#DCDCC8] bg-[#FFFDF9] p-5 shadow-2xs sm:p-6 dark:border-[#283A34] dark:bg-[#182420]">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#1A1E1D] dark:text-[#F2F1EC]">
              Comparativa de períodos
            </h2>
            <p className="text-xs text-[#646B68] dark:text-[#969E9A]">
              Identifica en qué categorías subió o bajó tu gasto entre dos meses
            </p>
          </div>

          {availableMonths.length >= 2 && (
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Mes principal"
                value={monthA}
                onChange={(e) => setMonthA(e.target.value)}
                className="rounded-xl border border-[#D8D5CC] bg-[#FAF9F6] px-3 py-1.5 text-xs font-semibold text-[#1A1E1D] focus:border-[#143D32] focus:outline-none dark:border-[#323B38] dark:bg-[#1E2422] dark:text-[#F2F1EC] dark:focus:border-[#3A8F73]"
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
              </select>

              <ArrowLeftRight className="h-3.5 w-3.5 text-[#747B78] dark:text-[#8C9590]" />

              <select
                aria-label="Mes de referencia"
                value={monthB}
                onChange={(e) => setMonthB(e.target.value)}
                className="rounded-xl border border-[#D8D5CC] bg-[#FAF9F6] px-3 py-1.5 text-xs font-semibold text-[#1A1E1D] focus:border-[#143D32] focus:outline-none dark:border-[#323B38] dark:bg-[#1E2422] dark:text-[#F2F1EC] dark:focus:border-[#3A8F73]"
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
              </select>
            </div>
          )}
        </div>

        {!comparison ? (
          <div className="rounded-xl border border-dashed border-[#E6E4DD] bg-[#FAF9F6] p-8 text-center text-xs text-[#747B78] dark:border-[#2D3633] dark:bg-[#1C2120] dark:text-[#8C9590]">
            Necesitas movimientos de al menos 2 meses distintos para habilitar la comparativa.
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-[#E6DEC8] bg-[#F7F2EA] p-3.5 dark:border-[#2D423B] dark:bg-[#20302B]">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#646B68] dark:text-[#969E9A]">
                  Variación de ingresos
                </p>
                <p
                  className={`font-num mt-1 text-lg font-bold ${
                    comparison.ingresosDiff >= 0
                      ? 'text-[#143D32] dark:text-[#86D1B6]'
                      : 'text-[#8C3D32] dark:text-[#E5988D]'
                  }`}
                >
                  {comparison.ingresosDiff > 0 ? '+' : ''}
                  {formatClp(comparison.ingresosDiff)}
                </p>
                {comparison.ingresosDiffPct !== null && (
                  <p className="font-num text-[11px] text-[#747B78] dark:text-[#8C9590]">
                    {comparison.ingresosDiffPct > 0 ? '+' : ''}
                    {comparison.ingresosDiffPct.toFixed(1)}% vs{' '}
                    {formatMonthLabel(monthB)}
                  </p>
                )}
              </div>

              <div className="rounded-2xl border border-[#E6DEC8] bg-[#F7F2EA] p-3.5 dark:border-[#2D423B] dark:bg-[#20302B]">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#646B68] dark:text-[#969E9A]">
                  Variación de gastos
                </p>
                <p
                  className={`font-num mt-1 text-lg font-bold ${
                    comparison.gastosDiff <= 0
                      ? 'text-[#143D32] dark:text-[#86D1B6]'
                      : 'text-[#8C3D32] dark:text-[#E5988D]'
                  }`}
                >
                  {comparison.gastosDiff > 0 ? '+' : ''}
                  {formatClp(comparison.gastosDiff)}
                </p>
                {comparison.gastosDiffPct !== null && (
                  <p className="font-num text-[11px] text-[#747B78] dark:text-[#8C9590]">
                    {comparison.gastosDiffPct > 0 ? '+' : ''}
                    {comparison.gastosDiffPct.toFixed(1)}% vs{' '}
                    {formatMonthLabel(monthB)}
                  </p>
                )}
              </div>

              <div className="rounded-2xl border border-[#E6DEC8] bg-[#F7F2EA] p-3.5 dark:border-[#2D423B] dark:bg-[#20302B]">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#646B68] dark:text-[#969E9A]">
                  Diferencia de balance
                </p>
                <p
                  className={`font-num mt-1 text-lg font-bold ${
                    comparison.balanceDiff >= 0
                      ? 'text-[#143D32] dark:text-[#86D1B6]'
                      : 'text-[#8C3D32] dark:text-[#E5988D]'
                  }`}
                >
                  {comparison.balanceDiff > 0 ? '+' : ''}
                  {formatClp(comparison.balanceDiff)}
                </p>
                <p className="text-[11px] text-[#747B78] dark:text-[#8C9590]">
                  {comparison.balanceDiff >= 0
                    ? 'Mejor resultado mensual'
                    : 'Menor excedente mensual'}
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[540px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E6E4DD] text-[11px] font-semibold uppercase tracking-wide text-[#747B78] dark:border-[#28302D] dark:text-[#8C9590]">
                    <th className="py-2 pr-3">Categoría</th>
                    <th className="px-3 py-2 text-right">
                      {formatMonthLabel(monthB)}
                    </th>
                    <th className="px-3 py-2 text-right">
                      {formatMonthLabel(monthA)}
                    </th>
                    <th className="px-3 py-2 text-right">Diferencia ($)</th>
                    <th className="py-2 pl-3 text-right">Variación (%)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0EFEA] dark:divide-[#242C29]">
                  {comparison.categories.map((cat) => {
                    const increased = cat.diffAmount > 0;
                    const unchanged = cat.diffAmount === 0;
                    return (
                      <tr
                        key={cat.category}
                        className="hover:bg-[#FAF9F6] dark:hover:bg-[#1E2422]"
                      >
                        <td className="py-2.5 pr-3">
                          <div className="flex items-center gap-2">
                            <span
                              className="h-2.5 w-2.5 shrink-0 rounded-full"
                              style={{ backgroundColor: cat.color }}
                            />
                            <span className="font-semibold text-[#1A1E1D] dark:text-[#F2F1EC]">
                              {cat.label}
                            </span>
                          </div>
                        </td>
                        <td className="font-num px-3 py-2.5 text-right text-[#646B68] dark:text-[#969E9A]">
                          {formatClp(cat.amountB)}
                        </td>
                        <td className="font-num px-3 py-2.5 text-right font-semibold text-[#1A1E1D] dark:text-[#F2F1EC]">
                          {formatClp(cat.amountA)}
                        </td>
                        <td
                          className={`font-num px-3 py-2.5 text-right font-semibold ${
                            unchanged
                              ? 'text-[#747B78] dark:text-[#8C9590]'
                              : increased
                              ? 'text-[#8C3D32] dark:text-[#E5988D]'
                              : 'text-[#143D32] dark:text-[#86D1B6]'
                          }`}
                        >
                          {increased ? '+' : ''}
                          {formatClp(cat.diffAmount)}
                        </td>
                        <td className="py-2.5 pl-3 text-right">
                          {cat.diffPct === null ? (
                            <span className="font-num rounded-md bg-[#F0EFEA] px-2 py-0.5 text-[11px] text-[#646B68] dark:bg-[#242A28] dark:text-[#9CA39F]">
                              Nuevo
                            </span>
                          ) : (
                            <span
                              className={`font-num inline-block rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                                unchanged
                                  ? 'bg-[#F0EFEA] text-[#646B68] dark:bg-[#242A28] dark:text-[#9CA39F]'
                                  : increased
                                  ? 'bg-[#F8ECEA] text-[#8C3D32] dark:bg-[#311F1D] dark:text-[#E5988D]'
                                  : 'bg-[#E6F0EC] text-[#143D32] dark:bg-[#19332A] dark:text-[#86D1B6]'
                              }`}
                            >
                              {increased ? '+' : ''}
                              {cat.diffPct.toFixed(1)}%
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* 3. Gestor de cartolas subidas */}
      <section className="rounded-3xl border border-[#DCDCC8] bg-[#FFFDF9] p-5 shadow-2xs sm:p-6 dark:border-[#283A34] dark:bg-[#182420]">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#1A1E1D] dark:text-[#F2F1EC]">
              Cartolas subidas ({statements.length})
            </h2>
            <p className="text-xs text-[#646B68] dark:text-[#969E9A]">
              Historial ilimitado de archivos procesados con deduplicación automática
            </p>
          </div>

          <button
            type="button"
            onClick={() => uploadRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#143D32] bg-[#E6F0EC] px-3.5 py-2 text-xs font-semibold text-[#143D32] transition hover:bg-[#D5E6DF] dark:border-[#2E7D63] dark:bg-[#19332A] dark:text-[#8AD0B6] dark:hover:bg-[#224539]"
          >
            <Plus className="h-3.5 w-3.5" />
            Subir nueva cartola
          </button>
          <input
            ref={uploadRef}
            type="file"
            multiple
            accept=".pdf,.xlsx,.xls,.csv"
            className="hidden"
            onChange={(e) => {
              const files = Array.from(e.target.files ?? []);
              if (files.length > 0) onUploadFiles(files);
              e.target.value = '';
            }}
          />
        </div>

        <div className="divide-y divide-[#F0EFEA] dark:divide-[#242C29]">
          {sortedStatements.map((st) => (
            <div
              key={st.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3"
            >
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] text-[#143D32] dark:border-[#2D3633] dark:bg-[#1E2422] dark:text-[#86D1B6]">
                  {st.accountType === 'tarjeta_credito' ? (
                    <CreditCard className="h-4 w-4" />
                  ) : st.accountType === 'otra' ? (
                    <FileText className="h-4 w-4" />
                  ) : (
                    <Landmark className="h-4 w-4" />
                  )}
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-xs font-bold text-[#1A1E1D] dark:text-[#F2F1EC]">
                      {st.bankName}
                      {st.periodEnd
                        ? ` · ${formatMonthLabel(st.periodEnd.slice(0, 7))}`
                        : ` · ${st.label}`}
                    </p>
                  </div>
                  <p className="truncate text-[11px] text-[#747B78] dark:text-[#8C9590]">
                    {st.fileName}
                    {st.periodStart && st.periodEnd
                      ? ` · ${formatShortDate(st.periodStart)} – ${formatShortDate(
                          st.periodEnd
                        )}`
                      : ''}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="font-num rounded-lg bg-[#F6F5F1] px-2 py-1 text-[11px] font-semibold text-[#4B524F] dark:bg-[#222826] dark:text-[#B4BCB8]">
                  {st.transactionCount} mov.
                </span>

                <select
                  value={st.accountType}
                  aria-label="Tipo de cuenta"
                  onChange={(e) =>
                    onUpdateAccountType(st.id, e.target.value as AccountType)
                  }
                  className="rounded-lg border border-[#E6E4DD] bg-white px-2.5 py-1 text-[11px] font-medium text-[#3A413E] dark:border-[#323B38] dark:bg-[#1E2422] dark:text-[#D5DBD8]"
                >
                  {Object.entries(ACCOUNT_TYPE_LABELS).map(([val, lbl]) => (
                    <option
                      key={val}
                      value={val}
                      className="bg-white text-[#1A1E1D] dark:bg-[#1B201F] dark:text-[#F2F1EC]"
                    >
                      {lbl}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  title="Eliminar esta cartola"
                  onClick={() => onRemoveStatement(st.id)}
                  className="rounded-lg p-1.5 text-[#8A918E] transition hover:bg-[#FBF0EE] hover:text-[#A63D34] dark:text-[#7E8782] dark:hover:bg-[#311F1D] dark:hover:text-[#E5988D]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
