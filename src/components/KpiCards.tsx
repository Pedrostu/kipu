import React from 'react';
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowRightLeft,
  ArrowUpRight,
  Scale,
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
      className={`font-num inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
        Math.abs(pct) < 0.2
          ? 'bg-[#F0EFEA] text-[#5C6360] dark:bg-[#242A28] dark:text-[#A0A7A3]'
          : isGood
          ? 'bg-[#E6F0EC] text-[#143D32] dark:bg-[#19332A] dark:text-[#86D1B6]'
          : 'bg-[#F8ECEA] text-[#8C3D32] dark:bg-[#311F1D] dark:text-[#E5988D]'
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
}) => {
  const isPositiveBalance = kpis.balanceNeto >= 0;

  return (
    <section className="space-y-3">
      {/* Top Row: 3 Columns Bento */}
      <div className="grid gap-3 md:grid-cols-3">
        {/* 1. Ingresos reales */}
        <div className="rounded-2xl border border-[#E6E4DD] bg-white p-5 shadow-2xs dark:border-[#28302D] dark:bg-[#181C1B]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-[#646B68] dark:text-[#969E9A]">
              Ingresos reales
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#E6F0EC] text-[#143D32] dark:bg-[#19332A] dark:text-[#86D1B6]">
              <ArrowDownLeft className="h-4 w-4" />
            </span>
          </div>
          <p className="font-num mt-3 text-2xl font-bold tracking-tight text-[#1A1E1D] sm:text-[26px] dark:text-[#F2F1EC]">
            {formatClp(kpis.ingresosReales)}
          </p>
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
            <DeltaBadge
              pct={deltas.ingresosPct}
              prevLabel={deltas.previousMonthLabel}
            />
            {deltas.ingresosPct === null && (
              <span className="text-xs text-[#747B78] dark:text-[#848D89]">
                Excluye traspasos propios
              </span>
            )}
          </div>
        </div>

        {/* 2. Gastos reales */}
        <div className="rounded-2xl border border-[#E6E4DD] bg-white p-5 shadow-2xs dark:border-[#28302D] dark:bg-[#181C1B]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-[#646B68] dark:text-[#969E9A]">
              Gastos reales
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#F8ECEA] text-[#8C3D32] dark:bg-[#311F1D] dark:text-[#E5988D]">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>
          <p className="font-num mt-3 text-2xl font-bold tracking-tight text-[#1A1E1D] sm:text-[26px] dark:text-[#F2F1EC]">
            {formatClp(kpis.gastosReales)}
          </p>
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
            <DeltaBadge
              pct={deltas.gastosPct}
              prevLabel={deltas.previousMonthLabel}
              invertGood
            />
            {deltas.gastosPct === null && (
              <span className="text-xs text-[#747B78] dark:text-[#848D89]">
                Consumo, cuentas y envíos
              </span>
            )}
          </div>
        </div>

        {/* 3. Balance neto */}
        <div className="rounded-2xl border border-[#E6E4DD] bg-white p-5 shadow-2xs dark:border-[#28302D] dark:bg-[#181C1B]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-[#646B68] dark:text-[#969E9A]">
              Balance neto
            </span>
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-xl ${
                isPositiveBalance
                  ? 'bg-[#E6F0EC] text-[#143D32] dark:bg-[#19332A] dark:text-[#86D1B6]'
                  : 'bg-[#F8ECEA] text-[#8C3D32] dark:bg-[#311F1D] dark:text-[#E5988D]'
              }`}
            >
              <Scale className="h-4 w-4" />
            </span>
          </div>
          <p
            className={`font-num mt-3 text-2xl font-bold tracking-tight sm:text-[26px] ${
              isPositiveBalance
                ? 'text-[#143D32] dark:text-[#86D1B6]'
                : 'text-[#8C3D32] dark:text-[#E5988D]'
            }`}
          >
            {kpis.balanceNeto > 0 ? '+' : ''}
            {formatClp(kpis.balanceNeto)}
          </p>
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
            <DeltaBadge
              pct={deltas.balancePct}
              prevLabel={deltas.previousMonthLabel}
            />
            {kpis.savingsRate !== null && (
              <span className="font-num text-xs font-medium text-[#5C6360] dark:text-[#9CA39F]">
                Ahorro {kpis.savingsRate.toFixed(1)}%
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Row: 2 Columns Bento */}
      <div className="grid gap-3 md:grid-cols-2">
        {/* 4. Transferencias a terceros */}
        <button
          type="button"
          onClick={() => onFilterCategory('transferencias_terceros')}
          className="flex items-center justify-between gap-4 rounded-2xl border border-[#E6E4DD] bg-white p-4 text-left shadow-2xs transition hover:border-[#C7C3B8] hover:bg-[#FCFBF9] dark:border-[#28302D] dark:bg-[#181C1B] dark:hover:border-[#3A4541] dark:hover:bg-[#1D2221]"
        >
          <div className="flex items-center gap-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EFEFF2] text-[#3A4352] dark:bg-[#23282D] dark:text-[#B5BFC9]">
              <Send className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#646B68] dark:text-[#969E9A]">
                Transferencias a terceros
              </p>
              <p className="mt-0.5 text-xs text-[#747B78] dark:text-[#848D89]">
                <span className="font-num font-semibold text-[#3A4352] dark:text-[#D5DBD8]">
                  {kpis.transferenciasCount}
                </span>{' '}
                envío{kpis.transferenciasCount === 1 ? '' : 's'} en el período · Ver movimientos
              </p>
            </div>
          </div>
          <p className="font-num text-xl font-bold text-[#1A1E1D] dark:text-[#F2F1EC]">
            {formatClp(kpis.totalTransferenciasTerceros)}
          </p>
        </button>

        {/* 5. Costos financieros ocultos */}
        <button
          type="button"
          onClick={() => onFilterCategory('costos_financieros')}
          className={`flex items-center justify-between gap-4 rounded-2xl border p-4 text-left shadow-2xs transition ${
            kpis.costosFinancieros > 0
              ? 'border-[#E4D7B8] bg-[#FAF6EC] hover:bg-[#F5EFE0] dark:border-[#4A3E24] dark:bg-[#241F14] dark:hover:bg-[#2C2618]'
              : 'border-[#E6E4DD] bg-white hover:bg-[#FCFBF9] dark:border-[#28302D] dark:bg-[#181C1B] dark:hover:bg-[#1D2221]'
          }`}
        >
          <div className="flex items-center gap-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EFE5CC] text-[#785D22] dark:bg-[#3A311C] dark:text-[#DFC178]">
              <AlertCircle className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#6B5A34] dark:text-[#DFC178]">
                Costos financieros ocultos
              </p>
              <p className="mt-0.5 text-xs text-[#786843] dark:text-[#B9A470]">
                <span className="font-num font-semibold">
                  {kpis.costosFinancierosCount}
                </span>{' '}
                cobro{kpis.costosFinancierosCount === 1 ? '' : 's'} (intereses, impuestos, comisiones)
              </p>
            </div>
          </div>
          <p className="font-num text-xl font-bold text-[#1A1E1D] dark:text-[#F2F1EC]">
            {formatClp(kpis.costosFinancieros)}
          </p>
        </button>
      </div>

      {/* Discreet internal transfers note */}
      {kpis.movimientosInternosCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E6E4DD] bg-[#EFECE5]/70 px-4 py-2 text-xs text-[#5C6360] dark:border-[#262E2B] dark:bg-[#191E1D] dark:text-[#969E9A]">
          <div className="flex items-center gap-2">
            <ArrowRightLeft className="h-3.5 w-3.5 shrink-0 text-[#646B68] dark:text-[#848D89]" />
            <span>
              Se excluyeron{' '}
              <strong className="font-num font-semibold text-[#1A1E1D] dark:text-[#F2F1EC]">
                {kpis.movimientosInternosCount}
              </strong>{' '}
              movimientos internos (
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
