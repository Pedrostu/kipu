import React from 'react';
import {
  ArrowDownLeft,
  ArrowRightLeft,
  ArrowUpRight,
  Briefcase,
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
      className={`font-num inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
        Math.abs(pct) < 0.2
          ? 'bg-[#F0ECE2] text-[#5C665E] dark:bg-[#242A28] dark:text-[#A0A7A3]'
          : isGood
          ? 'bg-[#E4EDD6] text-[#245F53] dark:bg-[#19332A] dark:text-[#8DD1BD]'
          : 'bg-[#F8EEE8] text-[#8C5236] dark:bg-[#31211B] dark:text-[#E5B095]'
      }`}
    >
      {isUp ? (
        <TrendingUp className="h-3 w-3" />
      ) : (
        <TrendingDown className="h-3 w-3" />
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

  return (
    <section className="space-y-3.5">
      {/* Hero Card: Balance Neto centrado en superficie verde salvia suave */}
      <div className="rounded-3xl border border-[#7BBFA6]/50 bg-[#E7F0E4] p-5 shadow-2xs sm:p-6 dark:border-[#2E4D43] dark:bg-[#1D322B]">
        <div className="flex flex-col items-center text-center">
          <span className="text-xs font-medium tracking-wide text-[#5C665E] uppercase dark:text-[#969E9A]">
            Balance neto del período
          </span>

          <div className="sage-capsule mt-2.5 inline-flex items-center justify-center px-5 py-2">
            <p
              className={`font-num text-3xl font-extrabold tracking-tight sm:text-4xl ${
                isPositiveBalance
                  ? 'text-[#245F53] dark:text-[#8DD1BD]'
                  : 'text-[#8C5236] dark:text-[#E5B095]'
              }`}
            >
              {kpis.balanceNeto > 0 ? '+' : ''}
              {formatClp(kpis.balanceNeto)}
            </p>
          </div>

          <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2">
            {kpis.savingsRate !== null && (
              <span className="font-num inline-flex items-center rounded-full bg-[#E4EDD6] px-3 py-0.5 text-xs font-semibold text-[#245F53] dark:bg-[#1C332B] dark:text-[#8DD1BD]">
                Ahorro {kpis.savingsRate.toFixed(1)}%
              </span>
            )}
            <DeltaBadge
              pct={deltas.balancePct}
              prevLabel={deltas.previousMonthLabel}
            />
          </div>
        </div>

        {/* Thin proportion bar: Ingresos (#2E7A6A) vs Gastos (#C98A6B) */}
        <div className="mt-5">
          <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[#EFECE3] dark:bg-[#242A28]">
            <div
              className="h-full bg-[#2E7A6A] transition-all"
              style={{ width: `${incomeRatio}%` }}
              title={`Ingresos: ${incomeRatio}%`}
            />
            <div
              className="h-full bg-[#C98A6B] transition-all"
              style={{ width: `${expenseRatio}%` }}
              title={`Gastos: ${expenseRatio}%`}
            />
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[11px] font-medium text-[#646E68] dark:text-[#8C9590]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#2E7A6A]" />
              Ingresos ({incomeRatio}%)
            </span>
            <span className="inline-flex items-center gap-1.5">
              Gastos ({expenseRatio}%)
              <span className="h-2 w-2 rounded-full bg-[#C98A6B]" />
            </span>
          </div>
        </div>
      </div>

      {/* Symmetric 4-Card Grid (2x2 mobile / 4-col desktop), paper-beige surface */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {/* 1. Ingresos */}
        <button
          type="button"
          onClick={() => onFilterCategory('ingresos')}
          className="flex flex-col items-center justify-center rounded-3xl border border-[#E6DEC8] bg-[#F7F2EA] p-4 text-center shadow-2xs transition hover:border-[#7BBFA6] hover:bg-[#EFE8DB] dark:border-[#2D423B] dark:bg-[#20302B] dark:hover:border-[#466B5F] dark:hover:bg-[#253832]"
        >
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4E5B55] dark:text-[#A8B7B0]">
            <ArrowDownLeft className="h-3.5 w-3.5 shrink-0 text-[#2E7A6A] dark:text-[#7BBFA6]" />
            Ingresos
          </span>
          <span className="sage-capsule font-num mt-2.5 inline-block px-3 py-1.5 text-lg font-bold tracking-tight text-[#1F2D28] sm:text-xl dark:text-[#F2EFE8]">
            {formatClp(kpis.ingresosReales)}
          </span>
        </button>

        {/* 2. Sueldo */}
        <button
          type="button"
          onClick={() => onFilterCategory('ingresos')}
          className="flex flex-col items-center justify-center rounded-3xl border border-[#E6DEC8] bg-[#F7F2EA] p-4 text-center shadow-2xs transition hover:border-[#7BBFA6] hover:bg-[#EFE8DB] dark:border-[#2D423B] dark:bg-[#20302B] dark:hover:border-[#466B5F] dark:hover:bg-[#253832]"
        >
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4E5B55] dark:text-[#A8B7B0]">
            <Briefcase className="h-3.5 w-3.5 shrink-0 text-[#2E6F5F] dark:text-[#B5CC68]" />
            Sueldo
          </span>
          <span className="sage-capsule font-num mt-2.5 inline-block px-3 py-1.5 text-lg font-bold tracking-tight text-[#1F2D28] sm:text-xl dark:text-[#F2EFE8]">
            {formatClp(kpis.sueldosIngresos)}
          </span>
        </button>

        {/* 3. Gastos */}
        <button
          type="button"
          onClick={() => onFilterType('cargo')}
          className="flex flex-col items-center justify-center rounded-3xl border border-[#E6DEC8] bg-[#F7F2EA] p-4 text-center shadow-2xs transition hover:border-[#C98A6B] hover:bg-[#EFE8DB] dark:border-[#2D423B] dark:bg-[#20302B] dark:hover:border-[#7A5443] dark:hover:bg-[#253832]"
        >
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4E5B55] dark:text-[#A8B7B0]">
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#C98A6B]" />
            Gastos
          </span>
          <span className="sage-capsule font-num mt-2.5 inline-block px-3 py-1.5 text-lg font-bold tracking-tight text-[#1F2D28] sm:text-xl dark:text-[#F2EFE8]">
            {formatClp(kpis.gastosReales)}
          </span>
        </button>

        {/* 4. Transferencias */}
        <button
          type="button"
          onClick={() => onFilterCategory('transferencias_terceros')}
          className="flex flex-col items-center justify-center rounded-3xl border border-[#E6DEC8] bg-[#F7F2EA] p-4 text-center shadow-2xs transition hover:border-[#7BBFA6] hover:bg-[#EFE8DB] dark:border-[#2D423B] dark:bg-[#20302B] dark:hover:border-[#466B5F] dark:hover:bg-[#253832]"
        >
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4E5B55] dark:text-[#A8B7B0]">
            <Send className="h-3.5 w-3.5 shrink-0 text-[#678B65] dark:text-[#A2AB79]" />
            Transferencias
          </span>
          <span className="sage-capsule font-num mt-2.5 inline-block px-3 py-1.5 text-lg font-bold tracking-tight text-[#1F2D28] sm:text-xl dark:text-[#F2EFE8]">
            {formatClp(kpis.totalTransferenciasTerceros)}
          </span>
        </button>
      </div>

      {/* Discreet internal transfers pill */}
      {kpis.movimientosInternosCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E6DEC8] bg-[#F7F2EA] px-4 py-2.5 text-xs text-[#54615B] dark:border-[#2D423B] dark:bg-[#20302B] dark:text-[#A8B7B0]">
          <div className="flex items-center gap-2">
            <ArrowRightLeft className="h-3.5 w-3.5 shrink-0 text-[#2E6F5F] dark:text-[#7BBFA6]" />
            <span>
              Se excluyeron{' '}
              <strong className="font-num font-bold text-[#1F2D28] dark:text-[#F2EFE8]">
                {kpis.movimientosInternosCount}
              </strong>{' '}
              traspasos internos (
              <span className="font-num font-semibold text-[#1F2D28] dark:text-[#F2EFE8]">
                {formatClp(kpis.movimientosInternosTotal)}
              </span>
              ) entre cuentas propias o línea de crédito.
            </span>
          </div>
          <button
            type="button"
            onClick={() => onFilterCategory('movimientos_internos')}
            className="font-semibold text-[#2E6F5F] underline-offset-2 hover:underline dark:text-[#7BBFA6]"
          >
            Revisar
          </button>
        </div>
      )}
    </section>
  );
};
