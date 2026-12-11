import React from 'react';
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowRightLeft,
  ArrowUpRight,
  Send,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import type { DashboardKpis, KpiDeltas } from '../engine/analytics';
import { formatClp } from '../parsers/utils';

interface KpiCardsProps {
  kpis: DashboardKpis;
  deltas: KpiDeltas;
  onFilterCategory: (category: string) => void;
  onFilterType: (type: string) => void;
}

const DeltaBadge: React.FC<{
  pct: number | null;
  prevLabel: string | null;
  invertGood?: boolean;
}> = ({ pct, prevLabel, invertGood = false }) => {
  if (pct === null || !prevLabel) return null;
  const isUp = pct > 0;
  const isGood = invertGood ? !isUp : isUp;
  const absFormatted = `${isUp ? '+' : ''}${pct.toFixed(1)}%`;

  return (
    <span
      className={`font-num inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
        Math.abs(pct) < 0.2
          ? 'bg-[#F0EFEA] text-[#5C6360] dark:bg-[#242A28] dark:text-[#A0A7A3]'
          : isGood
          ? 'bg-[#E6F0EC] text-[#143D32] dark:bg-[#19332A] dark:text-[#86D1B6]'
          : 'bg-[#F8ECEA] text-[#8C3D32] dark:bg-[#311F1D] dark:text-[#E5988D]'
      }`}
    >
      {isUp ? (
        <TrendingUp className="h-2.5 w-2.5" />
      ) : (
        <TrendingDown className="h-2.5 w-2.5" />
      )}
      {absFormatted} vs {prevLabel}
    </span>
  );
};

export const KpiCards: React.FC<KpiCardsProps> = ({
  kpis,
  deltas,
  onFilterCategory,
  onFilterType,
}) => {
  const isPositiveBalance = kpis.balanceNeto >= 0;
  const totalFlow = kpis.ingresosReales + kpis.gastosReales;
  const incomeRatio =
    totalFlow > 0 ? Math.round((kpis.ingresosReales / totalFlow) * 100) : 50;
  const expenseRatio = totalFlow > 0 ? 100 - incomeRatio : 50;

  const incomeSubtext =
    kpis.ingresosReales === 0
      ? 'Sin abonos reales'
      : kpis.otrosIngresos === 0 && kpis.sueldosIngresos > 0
      ? '100% Sueldo'
      : kpis.sueldosIngresos > 0
      ? `Sueldo: ${formatClp(kpis.sueldosIngresos)} · Otros: ${formatClp(
          kpis.otrosIngresos
        )}`
      : `Otros ingresos: ${formatClp(kpis.otrosIngresos)}`;

  return (
    <section className="space-y-3">
      {/* Hero Card: Balance Neto + Tasa de Ahorro + Barra de Proporción */}
      <div className="rounded-2xl border border-[#E6E4DD] bg-white p-4 shadow-2xs sm:p-5 dark:border-[#28302D] dark:bg-[#181C1B]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#646B68] dark:text-[#969E9A]">
              Balance neto del período
            </span>
            <div className="mt-1 flex flex-wrap items-baseline gap-2.5">
              <p
                className={`font-num text-2xl font-extrabold tracking-tight sm:text-3xl ${
                  isPositiveBalance
                    ? 'text-[#143D32] dark:text-[#86D1B6]'
                    : 'text-[#8C3D32] dark:text-[#E5988D]'
                }`}
              >
                {kpis.balanceNeto > 0 ? '+' : ''}
                {formatClp(kpis.balanceNeto)}
              </p>
              <DeltaBadge
                pct={deltas.balancePct}
                prevLabel={deltas.previousMonthLabel}
              />
            </div>
          </div>

          {kpis.savingsRate !== null && (
            <div className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] px-3 py-2 text-right dark:border-[#2A322F] dark:bg-[#1D2221]">
              <span className="block text-[10px] font-semibold uppercase tracking-wide text-[#747B78] dark:text-[#8C9590]">
                Tasa de ahorro
              </span>
              <span
                className={`font-num text-sm font-bold ${
                  kpis.savingsRate >= 0
                    ? 'text-[#143D32] dark:text-[#86D1B6]'
                    : 'text-[#8C3D32] dark:text-[#E5988D]'
                }`}
              >
                {kpis.savingsRate.toFixed(1)}%
              </span>
            </div>
          )}
        </div>

        {/* Thin proportion bar: Ingresos vs Gastos */}
        <div className="mt-3.5">
          <div className="flex h-2 w-full overflow-hidden rounded-full bg-[#EFECE6] dark:bg-[#242A28]">
            <div
              className="h-full bg-[#1E6B52] transition-all dark:bg-[#2E8B6B]"
              style={{ width: `${incomeRatio}%` }}
              title={`Ingresos: ${incomeRatio}%`}
            />
            <div
              className="h-full bg-[#B85C4F] transition-all dark:bg-[#CC6D60]"
              style={{ width: `${expenseRatio}%` }}
              title={`Gastos: ${expenseRatio}%`}
            />
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[10px] text-[#747B78] dark:text-[#8C9590]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#1E6B52] dark:bg-[#2E8B6B]" />
              Ingresos ({incomeRatio}%)
            </span>
            <span className="inline-flex items-center gap-1.5">
              Gastos ({expenseRatio}%)
              <span className="h-1.5 w-1.5 rounded-full bg-[#B85C4F] dark:bg-[#CC6D60]" />
            </span>
          </div>
        </div>
      </div>

      {/* Compact 2x2 Mobile / 4-Col Desktop Metric Grid */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {/* 1. Ingresos reales */}
        <button
          type="button"
          onClick={() => onFilterCategory('ingresos')}
          className="flex flex-col justify-between rounded-2xl border border-[#E6E4DD] bg-white p-3.5 text-left shadow-2xs transition hover:border-[#C7C3B8] hover:bg-[#FCFBF9] sm:p-4 dark:border-[#28302D] dark:bg-[#181C1B] dark:hover:border-[#3A4541] dark:hover:bg-[#1D2221]"
        >
          <div className="flex items-center justify-between gap-1.5">
            <span className="flex items-center gap-1.5 text-[11px] font-semibold text-[#5C6360] dark:text-[#969E9A]">
              <ArrowDownLeft className="h-3.5 w-3.5 shrink-0 text-[#1E6B52] dark:text-[#86D1B6]" />
              Ingresos reales
            </span>
          </div>
          <p className="font-num mt-2 text-lg font-bold tracking-tight text-[#1A1E1D] sm:text-xl dark:text-[#F2F1EC]">
            {formatClp(kpis.ingresosReales)}
          </p>
          <p className="font-num mt-1 truncate text-[11px] text-[#646B68] dark:text-[#8E9793]">
            {incomeSubtext}
          </p>
        </button>

        {/* 2. Gastos reales */}
        <button
          type="button"
          onClick={() => onFilterType('cargo')}
          className="flex flex-col justify-between rounded-2xl border border-[#E6E4DD] bg-white p-3.5 text-left shadow-2xs transition hover:border-[#C7C3B8] hover:bg-[#FCFBF9] sm:p-4 dark:border-[#28302D] dark:bg-[#181C1B] dark:hover:border-[#3A4541] dark:hover:bg-[#1D2221]"
        >
          <div className="flex items-center justify-between gap-1.5">
            <span className="flex items-center gap-1.5 text-[11px] font-semibold text-[#5C6360] dark:text-[#969E9A]">
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#B85C4F] dark:text-[#E5988D]" />
              Gastos reales
            </span>
          </div>
          <p className="font-num mt-2 text-lg font-bold tracking-tight text-[#1A1E1D] sm:text-xl dark:text-[#F2F1EC]">
            {formatClp(kpis.gastosReales)}
          </p>
          <p className="font-num mt-1 truncate text-[11px] text-[#646B68] dark:text-[#8E9793]">
            {kpis.gastosCount} compra{kpis.gastosCount === 1 ? '' : 's'}/pagos
          </p>
        </button>

        {/* 3. Transferencias */}
        <button
          type="button"
          onClick={() => onFilterCategory('transferencias_terceros')}
          className="flex flex-col justify-between rounded-2xl border border-[#E6E4DD] bg-white p-3.5 text-left shadow-2xs transition hover:border-[#C7C3B8] hover:bg-[#FCFBF9] sm:p-4 dark:border-[#28302D] dark:bg-[#181C1B] dark:hover:border-[#3A4541] dark:hover:bg-[#1D2221]"
        >
          <div className="flex items-center justify-between gap-1.5">
            <span className="flex items-center gap-1.5 text-[11px] font-semibold text-[#5C6360] dark:text-[#969E9A]">
              <Send className="h-3.5 w-3.5 shrink-0 text-[#4A5568] dark:text-[#B5BFC9]" />
              Transferencias
            </span>
          </div>
          <p className="font-num mt-2 text-lg font-bold tracking-tight text-[#1A1E1D] sm:text-xl dark:text-[#F2F1EC]">
            {formatClp(kpis.totalTransferenciasTerceros)}
          </p>
          <p className="font-num mt-1 truncate text-[11px] text-[#646B68] dark:text-[#8E9793]">
            {kpis.transferenciasCount} envío
            {kpis.transferenciasCount === 1 ? '' : 's'} a terceros
          </p>
        </button>

        {/* 4. Costos financieros */}
        <button
          type="button"
          onClick={() => onFilterCategory('costos_financieros')}
          className={`flex flex-col justify-between rounded-2xl border p-3.5 text-left shadow-2xs transition sm:p-4 ${
            kpis.costosFinancieros > 0
              ? 'border-[#E4D7B8] bg-[#FAF6EC] hover:bg-[#F5EFE0] dark:border-[#4A3E24] dark:bg-[#241F14] dark:hover:bg-[#2C2618]'
              : 'border-[#E6E4DD] bg-white hover:bg-[#FCFBF9] dark:border-[#28302D] dark:bg-[#181C1B] dark:hover:bg-[#1D2221]'
          }`}
        >
          <div className="flex items-center justify-between gap-1.5">
            <span
              className={`flex items-center gap-1.5 text-[11px] font-semibold ${
                kpis.costosFinancieros > 0
                  ? 'text-[#6B5A34] dark:text-[#DFC178]'
                  : 'text-[#5C6360] dark:text-[#969E9A]'
              }`}
            >
              <AlertCircle
                className={`h-3.5 w-3.5 shrink-0 ${
                  kpis.costosFinancieros > 0
                    ? 'text-[#A6853C] dark:text-[#DFC178]'
                    : 'text-[#747B78] dark:text-[#848D89]'
                }`}
              />
              Costos financieros
            </span>
          </div>
          <p className="font-num mt-2 text-lg font-bold tracking-tight text-[#1A1E1D] sm:text-xl dark:text-[#F2F1EC]">
            {formatClp(kpis.costosFinancieros)}
          </p>
          <p
            className={`mt-1 truncate text-[11px] ${
              kpis.costosFinancieros > 0
                ? 'text-[#786843] dark:text-[#B9A470]'
                : 'text-[#646B68] dark:text-[#8E9793]'
            }`}
          >
            Intereses, imp. y comisiones
          </p>
        </button>
      </div>

      {/* Discreet internal transfers note */}
      {kpis.movimientosInternosCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E6E4DD] bg-[#EFECE5]/70 px-3.5 py-2 text-xs text-[#5C6360] dark:border-[#262E2B] dark:bg-[#191E1D] dark:text-[#969E9A]">
          <div className="flex items-center gap-2">
            <ArrowRightLeft className="h-3.5 w-3.5 shrink-0 text-[#646B68] dark:text-[#848D89]" />
            <span>
              Se excluyeron{' '}
              <strong className="font-num font-semibold text-[#1A1E1D] dark:text-[#F2F1EC]">
                {kpis.movimientosInternosCount}
              </strong>{' '}
              traspasos internos (
              <span className="font-num font-medium text-[#1A1E1D] dark:text-[#F2F1EC]">
                {formatClp(kpis.movimientosInternosTotal)}
              </span>
              ) entre cuentas propias o línea de crédito.
            </span>
          </div>
          <button
            type="button"
            onClick={() => onFilterCategory('movimientos_internos')}
            className="font-semibold text-[#143D32] underline-offset-2 hover:underline dark:text-[#86D1B6]"
          >
            Revisar
          </button>
        </div>
      )}
    </section>
  );
};
