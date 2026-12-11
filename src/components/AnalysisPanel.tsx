import React, { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CalendarDays,
  ChevronDown,
  Flame,
  PieChart as PieIcon,
  Repeat,
  ShoppingBag,
  TrendingUp,
  Users,
} from 'lucide-react';
import type {
  CategoryBreakdownItem,
  GastosHormigaSummary,
  MerchantRankingItem,
  RecurringSummary,
  TransferRecipientSummary,
  WeekdayFlowItem,
} from '../engine/analytics';
import { CATEGORIES } from '../engine/categorizer';
import { formatClp } from '../parsers/utils';
import type { CategoryId } from '../types/finance';

export type AnalysisViewKey =
  | 'categories'
  | 'hormiga'
  | 'merchants'
  | 'transfers'
  | 'recurring'
  | 'weekday';

interface AnalysisPanelProps {
  isDark: boolean;
  selectedView: AnalysisViewKey;
  onChangeView: (view: AnalysisViewKey) => void;
  includeTransfersInCategories: boolean;
  onToggleIncludeTransfers: (next: boolean) => void;
  breakdown: CategoryBreakdownItem[];
  hormiga: GastosHormigaSummary;
  topBySpend: MerchantRankingItem[];
  topByFrequency: MerchantRankingItem[];
  transfers: TransferRecipientSummary[];
  recurring: RecurringSummary;
  weekdayFlow: WeekdayFlowItem[];
  onSelectCategory: (cat: CategoryId) => void;
  onFilterSearch: (text: string) => void;
}

const VIEW_OPTIONS: Array<{
  key: AnalysisViewKey;
  label: string;
  subtitle: string;
}> = [
  {
    key: 'categories',
    label: 'Distribución y ranking por categoría',
    subtitle: 'Desglose porcentual y ranking ordenado de mayor a menor gasto',
  },
  {
    key: 'hormiga',
    label: 'Gastos hormiga',
    subtitle: 'Pequeños gastos frecuentes y su proyección anual (×12)',
  },
  {
    key: 'merchants',
    label: 'Ranking de comercios (Top 10)',
    subtitle: 'Dónde gastas más dinero y qué comercios visitas con mayor frecuencia',
  },
  {
    key: 'transfers',
    label: 'Transferencias a terceros',
    subtitle: 'Envíos salientes agrupados por destinatario',
  },
  {
    key: 'recurring',
    label: 'Suscripciones y pagos recurrentes',
    subtitle: 'Servicios fijos, suscripciones, planes y seguros detectados',
  },
  {
    key: 'weekday',
    label: 'Flujo de gasto por día de la semana',
    subtitle: 'Distribución de tus gastos reales de lunes a domingo',
  },
];

export const AnalysisPanel: React.FC<AnalysisPanelProps> = ({
  isDark,
  selectedView,
  onChangeView,
  includeTransfersInCategories,
  onToggleIncludeTransfers,
  breakdown,
  hormiga,
  topBySpend,
  topByFrequency,
  transfers,
  recurring,
  weekdayFlow,
  onSelectCategory,
  onFilterSearch,
}) => {
  const [merchantMode, setMerchantMode] = useState<'spend' | 'frequency'>(
    'spend'
  );

  const activeOption =
    VIEW_OPTIONS.find((o) => o.key === selectedView) ?? VIEW_OPTIONS[0];
  const breakdownTotal = breakdown.reduce((sum, b) => sum + b.amount, 0);
  const maxCategoryAmount = Math.max(1, ...breakdown.map((b) => b.amount));

  const activeRanking =
    merchantMode === 'spend' ? topBySpend : topByFrequency;
  const maxRankingValue =
    merchantMode === 'spend'
      ? Math.max(1, ...activeRanking.map((m) => m.totalAmount))
      : Math.max(1, ...activeRanking.map((m) => m.count));

  const peakDay = weekdayFlow.find((d) => d.isPeak);

  const tooltipStyle = {
    borderRadius: '12px',
    border: isDark ? '1px solid #2D3633' : '1px solid #E6E4DD',
    backgroundColor: isDark ? '#1D2321' : '#FFFFFF',
    color: isDark ? '#F2F1EC' : '#1A1E1D',
    fontSize: '12px',
    fontFamily: '"JetBrains Mono", monospace',
  };

  return (
    <section className="rounded-2xl border border-[#E6E4DD] bg-white p-5 shadow-2xs sm:p-6 dark:border-[#28302D] dark:bg-[#181C1B]">
      {/* Header with Dropdown Selector */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#EFECE6] pb-4 sm:flex-row sm:items-center dark:border-[#262E2B]">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#646B68] dark:text-[#969E9A]">
            Análisis detallado
          </span>
          <p className="mt-0.5 text-xs text-[#747B78] dark:text-[#848D89]">
            {activeOption.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {selectedView === 'categories' && (
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] px-3 py-1.5 text-xs font-medium text-[#3A413E] dark:border-[#2D3633] dark:bg-[#1E2422] dark:text-[#D5DBD8]">
              <span>Incluir transferencias</span>
              <button
                type="button"
                role="switch"
                aria-checked={includeTransfersInCategories}
                onClick={() =>
                  onToggleIncludeTransfers(!includeTransfersInCategories)
                }
                className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition ${
                  includeTransfersInCategories
                    ? 'bg-[#143D32] dark:bg-[#2E7D63]'
                    : 'bg-[#D2CFC6] dark:bg-[#3A4440]'
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition ${
                    includeTransfersInCategories
                      ? 'translate-x-4.5'
                      : 'translate-x-1'
                  }`}
                />
              </button>
            </label>
          )}

          <div className="relative w-full sm:w-auto">
            <select
              aria-label="Seleccionar vista de análisis"
              value={selectedView}
              onChange={(e) => onChangeView(e.target.value as AnalysisViewKey)}
              className="w-full appearance-none rounded-xl border border-[#D8D5CC] bg-[#FAF9F6] py-2 pr-9 pl-3.5 text-xs font-semibold text-[#1A1E1D] transition hover:border-[#143D32] focus:border-[#143D32] focus:bg-white focus:outline-none sm:min-w-[270px] dark:border-[#323B38] dark:bg-[#1E2422] dark:text-[#F2F1EC] dark:hover:border-[#3A8F73] dark:focus:border-[#3A8F73] dark:focus:bg-[#232A28]"
            >
              {VIEW_OPTIONS.map((opt) => (
                <option
                  key={opt.key}
                  value={opt.key}
                  className="bg-white text-[#1A1E1D] dark:bg-[#1B201F] dark:text-[#F2F1EC]"
                >
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#5C6360] dark:text-[#969E9A]" />
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="pt-5">
        {/* 1. Categorías */}
        {selectedView === 'categories' && (
          <>
            {breakdown.length === 0 ? (
              <EmptyNotice
                icon={<PieIcon className="h-5 w-5" />}
                text="No hay gastos registrados en este período."
              />
            ) : (
              <div className="grid items-start gap-6 lg:grid-cols-12">
                {/* Donut */}
                <div className="flex flex-col items-center lg:sticky lg:top-24 lg:col-span-5">
                  <div className="relative h-64 w-full max-w-[300px]">
                    <ResponsiveContainer width="100%" height={256}>
                      <PieChart>
                        <Pie
                          data={breakdown}
                          dataKey="amount"
                          nameKey="label"
                          cx="50%"
                          cy="50%"
                          innerRadius={68}
                          outerRadius={102}
                          paddingAngle={2}
                          stroke={isDark ? '#181C1B' : '#FFFFFF'}
                          strokeWidth={2}
                          onClick={(entry) => {
                            const cat =
                              (entry as { payload?: { category?: CategoryId } })
                                ?.payload?.category ??
                              (entry as { category?: CategoryId })?.category;
                            if (cat) onSelectCategory(cat);
                          }}
                          className="cursor-pointer focus:outline-none"
                        >
                          {breakdown.map((entry) => (
                            <Cell key={entry.category} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(value) => [
                            formatClp(Number(value ?? 0)),
                            'Monto',
                          ]}
                          contentStyle={tooltipStyle}
                          itemStyle={{ color: isDark ? '#F2F1EC' : '#1A1E1D' }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-[#747B78] dark:text-[#8C9590]">
                        {includeTransfersInCategories
                          ? 'Gasto total'
                          : 'Consumo directo'}
                      </span>
                      <span className="font-num mt-0.5 text-lg font-bold text-[#1A1E1D] dark:text-[#F2F1EC]">
                        {formatClp(breakdownTotal)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Horizontal Ranking Bars with visible $ and % */}
                <div className="space-y-2.5 lg:col-span-7">
                  {breakdown.map((item) => {
                    const widthPct = Math.max(
                      2,
                      (item.amount / maxCategoryAmount) * 100
                    );
                    return (
                      <button
                        key={item.category}
                        type="button"
                        onClick={() => onSelectCategory(item.category)}
                        className="group block w-full rounded-xl px-2.5 py-2 text-left transition hover:bg-[#FAF9F6] dark:hover:bg-[#1E2422]"
                      >
                        <div className="flex items-baseline justify-between gap-2 text-xs">
                          <div className="flex min-w-0 items-center gap-2">
                            <span
                              className="h-2.5 w-2.5 shrink-0 rounded-full"
                              style={{ backgroundColor: item.color }}
                            />
                            <span className="truncate font-semibold text-[#1A1E1D] group-hover:text-[#143D32] dark:text-[#E8EBE9] dark:group-hover:text-[#86D1B6]">
                              {item.label}
                            </span>
                            <span className="font-num text-[11px] text-[#7A817E] dark:text-[#848D89]">
                              ({item.count})
                            </span>
                          </div>
                          <div className="font-num flex shrink-0 items-baseline gap-2.5">
                            <span className="font-bold text-[#1A1E1D] dark:text-[#F2F1EC]">
                              {formatClp(item.amount)}
                            </span>
                            <span className="w-11 text-right text-[11px] font-medium text-[#646B68] dark:text-[#969E9A]">
                              {item.percentage.toFixed(1)}%
                            </span>
                          </div>
                        </div>
                        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#EFECE6] dark:bg-[#252C29]">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${widthPct}%`,
                              backgroundColor: item.color,
                            }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}

        {/* 2. Gastos Hormiga */}
        {selectedView === 'hormiga' && (
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="flex flex-col justify-between rounded-2xl border border-[#E8CCC7] bg-[#FBF4F2] p-5 lg:col-span-5 dark:border-[#4E302C] dark:bg-[#251A18]">
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F3DFDB] px-2.5 py-1 text-[11px] font-bold text-[#8C3D32] dark:bg-[#3A2421] dark:text-[#E5988D]">
                    <Flame className="h-3.5 w-3.5" />
                    Fuga hormiga detectada
                  </span>
                  <span className="font-num text-xs font-semibold text-[#8C3D32] dark:text-[#E5988D]">
                    {hormiga.percentageOfExpenses.toFixed(1)}% del gasto
                  </span>
                </div>

                <p className="mt-4 text-xs text-[#6B4A45] dark:text-[#C4A19B]">
                  Total en el período ({hormiga.count} compras)
                </p>
                <p className="font-num mt-1 text-3xl font-bold text-[#1A1E1D] dark:text-[#F2F1EC]">
                  {formatClp(hormiga.total)}
                </p>

                <div className="mt-5 rounded-xl border border-[#E8CCC7] bg-white p-4 dark:border-[#4E302C] dark:bg-[#1B1514]">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#8C3D32] dark:text-[#E5988D]">
                    <TrendingUp className="h-4 w-4" />
                    Proyección anual (×12 meses)
                  </div>
                  <p className="font-num mt-1 text-2xl font-bold text-[#8C3D32] dark:text-[#E5988D]">
                    {formatClp(hormiga.annualProjection)}
                  </p>
                  <p className="font-num mt-1 text-[11px] text-[#646B68] dark:text-[#969E9A]">
                    Ticket promedio: {formatClp(hormiga.averageTicket)} · Base:{' '}
                    {formatClp(hormiga.monthlyAverage)}/mes
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectCategory('gastos_hormiga')}
                className="mt-4 w-full rounded-xl border border-[#DFB9B2] bg-white py-2.5 text-xs font-semibold text-[#8C3D32] transition hover:bg-[#F8ECEA] dark:border-[#5C3934] dark:bg-[#2E201E] dark:text-[#E5988D] dark:hover:bg-[#3A2724]"
              >
                Ver compras hormiga en Movimientos
              </button>
            </div>

            <div className="lg:col-span-7">
              <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-[#646B68] dark:text-[#969E9A]">
                Principales comercios hormiga
              </h4>
              {hormiga.topMerchants.length === 0 ? (
                <EmptyNotice
                  icon={<Flame className="h-5 w-5" />}
                  text="No se detectaron gastos hormiga en este período."
                />
              ) : (
                <div className="space-y-2">
                  {hormiga.topMerchants.map((m, idx) => (
                    <button
                      key={m.normalizedMerchant}
                      type="button"
                      onClick={() => onFilterSearch(m.merchant)}
                      className="flex w-full items-center justify-between rounded-xl border border-[#EFECE6] bg-[#FAF9F6] px-4 py-3 text-left transition hover:border-[#D8D5CC] hover:bg-white dark:border-[#262E2B] dark:bg-[#1D2221] dark:hover:border-[#3A4541] dark:hover:bg-[#222826]"
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-num text-xs font-bold text-[#8A918E] dark:text-[#6E7773]">
                          #{idx + 1}
                        </span>
                        <div>
                          <p className="text-xs font-semibold text-[#1A1E1D] dark:text-[#F2F1EC]">
                            {m.merchant}
                          </p>
                          <p className="font-num text-[11px] text-[#747B78] dark:text-[#8E9793]">
                            {m.count} compra{m.count === 1 ? '' : 's'} · prom.{' '}
                            {formatClp(Math.round(m.amount / m.count))}
                          </p>
                        </div>
                      </div>
                      <span className="font-num text-sm font-bold text-[#1A1E1D] dark:text-[#F2F1EC]">
                        {formatClp(m.amount)}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 3. Ranking de Comercios */}
        {selectedView === 'merchants' && (
          <div>
            <div className="mb-4 flex items-center justify-between gap-2">
              <p className="text-xs text-[#646B68] dark:text-[#969E9A]">
                Excluye transferencias a personas y movimientos internos.
              </p>
              <div className="inline-flex rounded-xl border border-[#E6E4DD] bg-[#F6F5F1] p-1 dark:border-[#2A322F] dark:bg-[#121615]">
                <button
                  type="button"
                  onClick={() => setMerchantMode('spend')}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                    merchantMode === 'spend'
                      ? 'bg-white text-[#143D32] shadow-2xs dark:bg-[#222927] dark:text-[#9FD6C2]'
                      : 'text-[#646B68] hover:text-[#1A1E1D] dark:text-[#929A96] dark:hover:text-[#F2F1EC]'
                  }`}
                >
                  Por monto ($)
                </button>
                <button
                  type="button"
                  onClick={() => setMerchantMode('frequency')}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                    merchantMode === 'frequency'
                      ? 'bg-white text-[#143D32] shadow-2xs dark:bg-[#222927] dark:text-[#9FD6C2]'
                      : 'text-[#646B68] hover:text-[#1A1E1D] dark:text-[#929A96] dark:hover:text-[#F2F1EC]'
                  }`}
                >
                  Por visitas (#)
                </button>
              </div>
            </div>

            {activeRanking.length === 0 ? (
              <EmptyNotice
                icon={<ShoppingBag className="h-5 w-5" />}
                text="No hay compras en comercios para rankear en este período."
              />
            ) : (
              <div className="grid gap-2.5 sm:grid-cols-2">
                {activeRanking.map((item, idx) => {
                  const catMeta = CATEGORIES[item.category] ?? CATEGORIES.otros;
                  const val =
                    merchantMode === 'spend' ? item.totalAmount : item.count;
                  const pct = Math.max(3, (val / maxRankingValue) * 100);

                  return (
                    <button
                      key={item.normalizedMerchant}
                      type="button"
                      onClick={() => onFilterSearch(item.merchant)}
                      className="group rounded-xl border border-[#EFECE6] bg-[#FAF9F6] p-3 text-left transition hover:border-[#D4D0C7] hover:bg-white dark:border-[#262E2B] dark:bg-[#1D2221] dark:hover:border-[#3A4541] dark:hover:bg-[#222826]"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <div className="flex min-w-0 items-center gap-2">
                          <span className="font-num w-5 text-[11px] font-bold text-[#8A918E] dark:text-[#6E7773]">
                            #{idx + 1}
                          </span>
                          <span className="truncate font-semibold text-[#1A1E1D] group-hover:text-[#143D32] dark:text-[#F2F1EC] dark:group-hover:text-[#86D1B6]">
                            {item.merchant}
                          </span>
                          <span
                            className={`hidden rounded-full px-2 py-0.5 text-[10px] font-medium sm:inline-block ${catMeta.bgClass} ${catMeta.textClass}`}
                          >
                            {catMeta.shortLabel}
                          </span>
                        </div>
                        <div className="font-num shrink-0 text-right">
                          <span className="font-bold text-[#1A1E1D] dark:text-[#F2F1EC]">
                            {merchantMode === 'spend'
                              ? formatClp(item.totalAmount)
                              : `${item.count}×`}
                          </span>
                          <span className="ml-2 text-[11px] text-[#747B78] dark:text-[#8E9793]">
                            {merchantMode === 'spend'
                              ? `${item.count}×`
                              : formatClp(item.totalAmount)}
                          </span>
                        </div>
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#EAE7DF] dark:bg-[#2A322F]">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: catMeta.color,
                          }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* 4. Transferencias a Terceros */}
        {selectedView === 'transfers' && (
          <div>
            {transfers.length === 0 ? (
              <EmptyNotice
                icon={<Users className="h-5 w-5" />}
                text="No se detectaron transferencias a terceros en este período."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E6E4DD] text-[11px] font-semibold uppercase tracking-wide text-[#747B78] dark:border-[#28302D] dark:text-[#8C9590]">
                      <th className="py-2.5 pr-3">Destinatario</th>
                      <th className="px-3 py-2.5 text-center">Envíos</th>
                      <th className="px-3 py-2.5 text-right">Promedio</th>
                      <th className="px-3 py-2.5 text-right">% del total</th>
                      <th className="py-2.5 pl-3 text-right">Total enviado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0EFEA] dark:divide-[#242C29]">
                    {transfers.map((tr) => (
                      <tr
                        key={tr.normalizedRecipient}
                        onClick={() => onFilterSearch(tr.recipient)}
                        className="cursor-pointer transition hover:bg-[#FAF9F6] dark:hover:bg-[#1E2422]"
                      >
                        <td className="py-3 pr-3 font-semibold text-[#1A1E1D] dark:text-[#F2F1EC]">
                          {tr.recipient}
                        </td>
                        <td className="px-3 py-3 text-center">
                          <span className="font-num inline-flex rounded-full bg-[#EFEFF2] px-2.5 py-0.5 font-semibold text-[#3A4352] dark:bg-[#252B31] dark:text-[#B5BFC9]">
                            {tr.count}
                          </span>
                        </td>
                        <td className="font-num px-3 py-3 text-right text-[#646B68] dark:text-[#969E9A]">
                          {formatClp(tr.averageAmount)}
                        </td>
                        <td className="font-num px-3 py-3 text-right text-[#646B68] dark:text-[#969E9A]">
                          {tr.percentage.toFixed(1)}%
                        </td>
                        <td className="font-num py-3 pl-3 text-right font-bold text-[#1A1E1D] dark:text-[#F2F1EC]">
                          {formatClp(tr.totalAmount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* 5. Suscripciones y Pagos Recurrentes */}
        {selectedView === 'recurring' && (
          <div>
            {recurring.items.length === 0 ? (
              <EmptyNotice
                icon={<Repeat className="h-5 w-5" />}
                text="No se detectaron suscripciones ni pagos recurrentes."
              />
            ) : (
              <div className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-4 dark:border-[#28302D] dark:bg-[#1D2221]">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-[#646B68] dark:text-[#969E9A]">
                      Compromiso mensual estimado
                    </p>
                    <p className="font-num mt-1 text-2xl font-bold text-[#143D32] dark:text-[#86D1B6]">
                      {formatClp(recurring.totalMonthly)}
                      <span className="text-xs font-medium text-[#646B68] dark:text-[#8C9590]">
                        /mes
                      </span>
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-4 dark:border-[#28302D] dark:bg-[#1D2221]">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-[#646B68] dark:text-[#969E9A]">
                      Proyección anual (×12)
                    </p>
                    <p className="font-num mt-1 text-2xl font-bold text-[#1A1E1D] dark:text-[#F2F1EC]">
                      {formatClp(recurring.totalAnnual)}
                      <span className="text-xs font-medium text-[#646B68] dark:text-[#8C9590]">
                        /año
                      </span>
                    </p>
                  </div>
                </div>

                <div className="grid gap-2.5 sm:grid-cols-2">
                  {recurring.items.map((item) => {
                    const catMeta =
                      CATEGORIES[item.category] ?? CATEGORIES.otros;
                    return (
                      <button
                        key={item.normalizedMerchant}
                        type="button"
                        onClick={() => onFilterSearch(item.merchant)}
                        className="flex items-center justify-between gap-3 rounded-xl border border-[#EFECE6] bg-white px-4 py-3 text-left transition hover:border-[#D4D0C7] hover:bg-[#FAF9F6] dark:border-[#262E2B] dark:bg-[#1C2120] dark:hover:border-[#3A4541] dark:hover:bg-[#222826]"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="truncate text-xs font-bold text-[#1A1E1D] dark:text-[#F2F1EC]">
                              {item.merchant}
                            </span>
                            <span
                              className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${catMeta.bgClass} ${catMeta.textClass}`}
                            >
                              {catMeta.shortLabel}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[11px] text-[#747B78] dark:text-[#8E9793]">
                            {item.reason} · {item.occurrences} cobro
                            {item.occurrences === 1 ? '' : 's'}
                          </p>
                        </div>

                        <div className="font-num shrink-0 text-right">
                          <p className="text-xs font-bold text-[#1A1E1D] dark:text-[#F2F1EC]">
                            {formatClp(item.monthlyAmount)}/mes
                          </p>
                          <p className="text-[11px] text-[#747B78] dark:text-[#8E9793]">
                            {formatClp(item.annualProjection)}/año
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 6. Flujo por día de la semana */}
        {selectedView === 'weekday' && (
          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-[#5C6360] dark:text-[#9CA39F]">
                <CalendarDays className="h-4 w-4 text-[#143D32] dark:text-[#86D1B6]" />
                {peakDay && peakDay.totalAmount > 0 ? (
                  <span>
                    Mayor concentración de gasto los días{' '}
                    <strong className="font-semibold text-[#1A1E1D] dark:text-[#F2F1EC]">
                      {peakDay.dayLabel}
                    </strong>{' '}
                    (
                    <span className="font-num font-semibold text-[#143D32] dark:text-[#86D1B6]">
                      {formatClp(peakDay.totalAmount)}
                    </span>
                    )
                  </span>
                ) : (
                  <span>Sin cargos registrados en este período</span>
                )}
              </div>
            </div>

            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height={280}>
                <BarChart
                  data={weekdayFlow}
                  margin={{ top: 12, right: 12, left: 0, bottom: 4 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke={isDark ? '#27302C' : '#ECEAE3'}
                  />
                  <XAxis
                    dataKey="shortLabel"
                    tick={{ fontSize: 12, fill: isDark ? '#9CA39F' : '#5C6360' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tickFormatter={(v: number) =>
                      v >= 1000 ? `$${Math.round(v / 1000)}k` : `$${v}`
                    }
                    tick={{
                      fontSize: 11,
                      fill: isDark ? '#8C9590' : '#747B78',
                      fontFamily: '"JetBrains Mono", monospace',
                    }}
                    axisLine={false}
                    tickLine={false}
                    width={54}
                  />
                  <Tooltip
                    cursor={{ fill: isDark ? '#202624' : '#F6F5F1' }}
                    formatter={(value) => [
                      formatClp(Number(value ?? 0)),
                      'Gasto total',
                    ]}
                    labelFormatter={(label) => `Día: ${label}`}
                    contentStyle={tooltipStyle}
                    itemStyle={{ color: isDark ? '#F2F1EC' : '#1A1E1D' }}
                  />
                  <Bar dataKey="totalAmount" radius={[6, 6, 0, 0]} barSize={36}>
                    {weekdayFlow.map((entry) => (
                      <Cell
                        key={entry.shortLabel}
                        fill={
                          entry.isPeak
                            ? isDark
                              ? '#2E7D63'
                              : '#143D32'
                            : isDark
                            ? '#3B4843'
                            : '#B7C5BF'
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-3 grid grid-cols-7 gap-1 border-t border-[#EFECE6] pt-3 text-center dark:border-[#262E2B]">
              {weekdayFlow.map((d) => (
                <div key={d.shortLabel} className="text-[11px]">
                  <p className="font-semibold text-[#1A1E1D] dark:text-[#E8EBE9]">
                    {d.shortLabel}
                  </p>
                  <p className="font-num text-[#747B78] dark:text-[#8C9590]">
                    {d.count} mov.
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

const EmptyNotice: React.FC<{ icon: React.ReactNode; text: string }> = ({
  icon,
  text,
}) => (
  <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#E6E4DD] bg-[#FAF9F6] py-12 text-center text-[#747B78] dark:border-[#2D3633] dark:bg-[#1C2120] dark:text-[#8C9590]">
    <div className="mb-2 opacity-60">{icon}</div>
    <p className="text-xs">{text}</p>
  </div>
);
