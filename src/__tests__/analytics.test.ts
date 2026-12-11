import { describe, expect, it } from 'vitest';
import {
  computeCategoryBreakdown,
  computeGastosHormigaSummary,
  computeKpiDeltas,
  computeKpis,
  computeMerchantRankings,
  computeMonthlyEvolution,
  computePeriodComparison,
  computeTransferBreakdown,
  computeWeekdayFlow,
  deduplicateRawTransactions,
  detectRecurringPayments,
} from '../engine/analytics';
import { categorizeAllTransactions } from '../engine/categorizer';
import type { RawParsedTransaction, StoredRawTransaction } from '../types/finance';

const rawSample: StoredRawTransaction[] = [
  { id: '1', statementId: 's1', date: '2026-11-02', rawDescription: 'PAGO:DE SUELDOS', cargo: 0, abono: 1000000 },
  { id: '2', statementId: 's1', date: '2026-11-03', rawDescription: 'TRASPASO A CUENTA:0011223344', cargo: 200000, abono: 0 },
  { id: '3', statementId: 's1', date: '2026-11-03', rawDescription: 'TRASPASO DE CUENTA:0011223344', cargo: 0, abono: 200000 },
  { id: '4', statementId: 's1', date: '2026-11-04', rawDescription: 'PAGO:VENDOMATICA 888', cargo: 1400, abono: 0 },
  { id: '5', statementId: 's1', date: '2026-11-05', rawDescription: 'PAGO:VENDOMATICA S.A.', cargo: 1400, abono: 0 },
  { id: '6', statementId: 's1', date: '2026-11-06', rawDescription: 'PAGO:COPEC *SAN', cargo: 40000, abono: 0 },
  { id: '7', statementId: 's1', date: '2026-11-06', rawDescription: 'PAGO:SPOTIFY', cargo: 5000, abono: 0 },
  { id: '8', statementId: 's1', date: '2026-11-07', rawDescription: 'TRASPASO A:Ana Lopez', cargo: 20000, abono: 0 },
  { id: '9', statementId: 's1', date: '2026-11-08', rawDescription: 'TRASPASO A:Ana Lopez', cargo: 10000, abono: 0 },
  { id: '10', statementId: 's1', date: '2026-11-09', rawDescription: 'INTERESES LINEA DE CREDITO', cargo: 500, abono: 0 },
];

describe('analytics engine', () => {
  const txs = categorizeAllTransactions(rawSample, {}, {});

  it('excludes internal transfers from real income and real expense KPIs and splits salary vs other income', () => {
    const txsWithExtraIncome = categorizeAllTransactions(
      [
        ...rawSample,
        { id: '11', statementId: 's1', date: '2026-11-10', rawDescription: 'TRASPASO DE:DEVOLUCION', cargo: 0, abono: 50000 },
      ],
      {},
      {}
    );
    const kpis = computeKpis(txsWithExtraIncome);
    expect(kpis.ingresosReales).toBe(1050000);
    expect(kpis.sueldosIngresos).toBe(1000000);
    expect(kpis.otrosIngresos).toBe(50000);
    expect(kpis.gastosReales).toBe(1400 + 1400 + 40000 + 5000 + 20000 + 10000 + 500);
    expect(kpis.gastosCount).toBe(7);
    expect(kpis.balanceNeto).toBe(1050000 - kpis.gastosReales);
    expect(kpis.totalTransferenciasTerceros).toBe(30000);
    expect(kpis.transferenciasCount).toBe(2);
    expect(kpis.costosFinancieros).toBe(500);
    expect(kpis.movimientosInternosCount).toBe(2);
  });

  it('calculates gastos hormiga x12 annual projection', () => {
    const hormiga = computeGastosHormigaSummary(txs);
    expect(hormiga.total).toBe(2800);
    expect(hormiga.count).toBe(2);
    expect(hormiga.annualProjection).toBe(2800 * 12);
  });

  it('ranks merchants by spend and by frequency excluding transfers/internals', () => {
    const { topBySpend, topByFrequency } = computeMerchantRankings(txs);
    expect(topBySpend[0].merchant).toBe('Copec');
    expect(topBySpend[0].totalAmount).toBe(40000);
    expect(topByFrequency[0].merchant).toBe('Vendomatica');
    expect(topByFrequency[0].count).toBe(2);
  });

  it('groups transfers by recipient', () => {
    const transfers = computeTransferBreakdown(txs);
    expect(transfers).toHaveLength(1);
    expect(transfers[0]).toMatchObject({
      recipient: 'Ana Lopez',
      count: 2,
      totalAmount: 30000,
    });
  });

  it('detects recurring subscriptions and computes category breakdown & weekday flow', () => {
    const recurring = detectRecurringPayments(txs);
    expect(recurring.items.some((i) => i.merchant === 'Spotify')).toBe(true);
    expect(recurring.totalAnnual).toBe(recurring.totalMonthly * 12);

    const breakdown = computeCategoryBreakdown(txs);
    expect(breakdown[0].category).toBe('transporte_combustible');

    const weekday = computeWeekdayFlow(txs);
    expect(weekday).toHaveLength(7);
    const friday = weekday[4]; // 2026-11-06 is Friday -> 40.000 + 5.000 = 45.000
    expect(friday.totalAmount).toBe(45000);
    expect(friday.isPeak).toBe(true);
  });

  it('supports excluding third-party transfers from category breakdown', () => {
    const withTransfers = computeCategoryBreakdown(txs, { includeTransfers: true });
    const withoutTransfers = computeCategoryBreakdown(txs, { includeTransfers: false });
    expect(withTransfers.some((c) => c.category === 'transferencias_terceros')).toBe(true);
    expect(withoutTransfers.some((c) => c.category === 'transferencias_terceros')).toBe(false);
  });

  it('deduplicates overlapping imports while preserving multiple legitimate identical daily purchases', () => {
    const existing: StoredRawTransaction[] = [
      { id: 'e1', statementId: 's1', date: '2026-11-26', rawDescription: 'PAGO:VENDOMATICA 888', cargo: 1400, abono: 0 },
      { id: 'e2', statementId: 's1', date: '2026-11-26', rawDescription: 'PAGO:VENDOMATICA 888', cargo: 1400, abono: 0 },
      { id: 'e3', statementId: 's1', date: '2026-11-27', rawDescription: 'PAGO:COPEC *SAN', cargo: 35000, abono: 0 },
    ];

    const incoming: RawParsedTransaction[] = [
      // Overlapping duplicates
      { date: '2026-11-26', rawDescription: 'PAGO:VENDOMATICA 888', cargo: 1400, abono: 0 },
      { date: '2026-11-26', rawDescription: 'PAGO:VENDOMATICA 888', cargo: 1400, abono: 0 },
      // Brand new 3rd purchase on same day + brand new day with 2 identical purchases
      { date: '2026-11-28', rawDescription: 'PAGO:VENDOMATICA 888', cargo: 1400, abono: 0 },
      { date: '2026-11-28', rawDescription: 'PAGO:VENDOMATICA 888', cargo: 1400, abono: 0 },
    ];

    const res = deduplicateRawTransactions(existing, incoming, 's2');
    expect(res.duplicatesSkipped).toBe(2);
    expect(res.uniqueToAdd).toHaveLength(2);
  });

  it('computes multi-month evolution, KPI MoM deltas, and period comparison', () => {
    const multiRaw: StoredRawTransaction[] = [
      { id: 'm1', statementId: 's1', date: '2026-10-05', rawDescription: 'PAGO:DE SUELDOS', cargo: 0, abono: 1000000 },
      { id: 'm2', statementId: 's1', date: '2026-10-10', rawDescription: 'PAGO:JUMBO', cargo: 100000, abono: 0 },
      { id: 'm3', statementId: 's2', date: '2026-11-05', rawDescription: 'PAGO:DE SUELDOS', cargo: 0, abono: 1200000 },
      { id: 'm4', statementId: 's2', date: '2026-11-10', rawDescription: 'PAGO:JUMBO', cargo: 150000, abono: 0 },
    ];
    const multiTxs = categorizeAllTransactions(multiRaw, {}, {});

    const evo = computeMonthlyEvolution(multiTxs);
    expect(evo).toHaveLength(2);
    expect(evo[0].month).toBe('2026-10');
    expect(evo[1].month).toBe('2026-11');

    const comp = computePeriodComparison(multiTxs, '2026-11', '2026-10');
    expect(comp.ingresosDiff).toBe(200000);
    expect(comp.gastosDiff).toBe(50000);
    expect(comp.categories[0]).toMatchObject({
      category: 'supermercado',
      amountA: 150000,
      amountB: 100000,
      diffAmount: 50000,
    });
    expect(comp.categories[0].diffPct).toBeCloseTo(50, 1);

    const deltas = computeKpiDeltas(comp.kpisA, comp.kpisB, '2026-10');
    expect(deltas.ingresosPct).toBeCloseTo(20, 1);
    expect(deltas.gastosPct).toBeCloseTo(50, 1);
    expect(deltas.previousMonthLabel).toBe('Oct 26');
  });
});
