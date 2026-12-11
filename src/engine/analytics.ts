import { CATEGORIES } from './categorizer';
import type {
  CategoryId,
  RawParsedTransaction,
  StoredRawTransaction,
  Transaction,
} from '../types/finance';

export interface DashboardKpis {
  ingresosReales: number;
  sueldosIngresos: number;
  otrosIngresos: number;
  gastosReales: number;
  gastosCount: number;
  balanceNeto: number;
  savingsRate: number | null;
  totalTransferenciasTerceros: number;
  transferenciasCount: number;
  costosFinancieros: number;
  costosFinancierosCount: number;
  movimientosInternosTotal: number;
  movimientosInternosCount: number;
}

export interface KpiDeltas {
  ingresosPct: number | null;
  gastosPct: number | null;
  balancePct: number | null;
  previousMonthLabel: string | null;
}

export interface CategoryBreakdownItem {
  category: CategoryId;
  label: string;
  shortLabel: string;
  color: string;
  amount: number;
  count: number;
  percentage: number;
}

export interface GastosHormigaSummary {
  total: number;
  count: number;
  averageTicket: number;
  percentageOfExpenses: number;
  monthsCovered: number;
  monthlyAverage: number;
  annualProjection: number;
  topMerchants: Array<{
    merchant: string;
    normalizedMerchant: string;
    amount: number;
    count: number;
  }>;
}

export interface MerchantRankingItem {
  merchant: string;
  normalizedMerchant: string;
  category: CategoryId;
  totalAmount: number;
  count: number;
  averageAmount: number;
}

export interface TransferRecipientSummary {
  recipient: string;
  normalizedRecipient: string;
  count: number;
  totalAmount: number;
  averageAmount: number;
  percentage: number;
  dates: string[];
}

export interface RecurringPaymentItem {
  merchant: string;
  normalizedMerchant: string;
  category: CategoryId;
  monthlyAmount: number;
  annualProjection: number;
  occurrences: number;
  monthsCount: number;
  lastDate: string;
  reason: string;
}

export interface RecurringSummary {
  items: RecurringPaymentItem[];
  totalMonthly: number;
  totalAnnual: number;
}

export interface WeekdayFlowItem {
  dayIndex: number; // 0 = Lun .. 6 = Dom
  dayLabel: string;
  shortLabel: string;
  totalAmount: number;
  count: number;
  averageAmount: number;
  isPeak: boolean;
}

export interface MonthlyEvolutionItem {
  month: string; // YYYY-MM
  label: string; // Noviembre 2026
  shortLabel: string; // Nov 26
  ingresos: number;
  gastos: number;
  balance: number;
  savingsRate: number | null;
  transactionCount: number;
}

export interface PeriodCategoryDiff {
  category: CategoryId;
  label: string;
  shortLabel: string;
  color: string;
  amountA: number; // Selected/newer period
  amountB: number; // Baseline/older period
  diffAmount: number; // amountA - amountB
  diffPct: number | null;
}

export interface PeriodComparisonResult {
  monthA: string;
  monthB: string;
  kpisA: DashboardKpis;
  kpisB: DashboardKpis;
  ingresosDiff: number;
  ingresosDiffPct: number | null;
  gastosDiff: number;
  gastosDiffPct: number | null;
  balanceDiff: number;
  categories: PeriodCategoryDiff[];
}

export interface DeduplicationResult {
  uniqueToAdd: StoredRawTransaction[];
  duplicatesSkipped: number;
}

const MONTH_NAMES_ES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

const MONTH_SHORT_ES = [
  'Ene',
  'Feb',
  'Mar',
  'Abr',
  'May',
  'Jun',
  'Jul',
  'Ago',
  'Sep',
  'Oct',
  'Nov',
  'Dic',
];

export function formatMonthLabel(ym: string): string {
  const [y, m] = ym.split('-').map(Number);
  if (!y || !m || m < 1 || m > 12) return ym;
  return `${MONTH_NAMES_ES[m - 1]} ${y}`;
}

export function formatShortMonthLabel(ym: string): string {
  const [y, m] = ym.split('-').map(Number);
  if (!y || !m || m < 1 || m > 12) return ym;
  return `${MONTH_SHORT_ES[m - 1]} ${String(y).slice(-2)}`;
}

export function getAvailableMonths(
  transactions: Array<{ date: string }>
): string[] {
  const set = new Set<string>();
  for (const tx of transactions) {
    const ym = tx.date.slice(0, 7);
    if (/^\d{4}-\d{2}$/.test(ym)) {
      set.add(ym);
    }
  }
  return Array.from(set).sort((a, b) => b.localeCompare(a));
}

export function getPreviousMonthKey(
  currentMonth: string,
  availableMonthsDesc: string[]
): string | null {
  const idx = availableMonthsDesc.indexOf(currentMonth);
  if (idx === -1 || idx + 1 >= availableMonthsDesc.length) return null;
  return availableMonthsDesc[idx + 1];
}

function calcPctDelta(current: number, previous: number): number | null {
  if (previous === 0) return null;
  return ((current - previous) / Math.abs(previous)) * 100;
}

export function computeKpiDeltas(
  current: DashboardKpis,
  previous: DashboardKpis | null,
  previousMonthKey: string | null
): KpiDeltas {
  if (!previous || !previousMonthKey) {
    return {
      ingresosPct: null,
      gastosPct: null,
      balancePct: null,
      previousMonthLabel: null,
    };
  }
  return {
    ingresosPct: calcPctDelta(current.ingresosReales, previous.ingresosReales),
    gastosPct: calcPctDelta(current.gastosReales, previous.gastosReales),
    balancePct: calcPctDelta(current.balanceNeto, previous.balanceNeto),
    previousMonthLabel: formatShortMonthLabel(previousMonthKey),
  };
}

function buildDedupSignature(tx: {
  date: string;
  cargo: number;
  abono: number;
  rawDescription: string;
}): string {
  const normDesc = tx.rawDescription
    .trim()
    .replace(/\s+/g, ' ')
    .toUpperCase();
  return `${tx.date}|${Math.round(tx.cargo)}|${Math.round(tx.abono)}|${normDesc}`;
}

/**
 * Multiset-aware deduplication:
 * Preserves multiple legitimate identical transactions occurring on the same day
 * within a newly uploaded statement, while skipping exact overlapping duplicates
 * already present in stored history.
 */
export function deduplicateRawTransactions(
  existing: StoredRawTransaction[],
  incoming: RawParsedTransaction[],
  statementId: string
): DeduplicationResult {
  const existingCounts = new Map<string, number>();
  for (const tx of existing) {
    const sig = buildDedupSignature(tx);
    existingCounts.set(sig, (existingCounts.get(sig) ?? 0) + 1);
  }

  const incomingSeen = new Map<string, number>();
  const uniqueToAdd: StoredRawTransaction[] = [];
  let duplicatesSkipped = 0;

  incoming.forEach((tx, idx) => {
    const sig = buildDedupSignature(tx);
    const seenInBatch = (incomingSeen.get(sig) ?? 0) + 1;
    incomingSeen.set(sig, seenInBatch);

    const alreadyStored = existingCounts.get(sig) ?? 0;
    if (seenInBatch <= alreadyStored) {
      duplicatesSkipped += 1;
    } else {
      uniqueToAdd.push({
        ...tx,
        id: `${statementId}-tx-${idx + 1}`,
        statementId,
      });
    }
  });

  return { uniqueToAdd, duplicatesSkipped };
}

export function countDistinctMonths(transactions: Transaction[]): number {
  const months = new Set(
    transactions
      .map((t) => t.date.slice(0, 7))
      .filter((ym) => /^\d{4}-\d{2}$/.test(ym))
  );
  return Math.max(1, months.size);
}

const SALARY_INCOME_RX =
  /PAGO\s*:?\s*DE\s+SUELDOS|PAGO\s+DE\s+SUELDO|REMUNERACION|HONORARIOS|\bSUELDO\b/;

export function computeKpis(transactions: Transaction[]): DashboardKpis {
  let ingresosReales = 0;
  let sueldosIngresos = 0;
  let otrosIngresos = 0;
  let gastosReales = 0;
  let gastosCount = 0;
  let totalTransferenciasTerceros = 0;
  let transferenciasCount = 0;
  let costosFinancieros = 0;
  let costosFinancierosCount = 0;
  let movimientosInternosTotal = 0;
  let movimientosInternosCount = 0;

  for (const tx of transactions) {
    if (tx.category === 'movimientos_internos') {
      movimientosInternosTotal += tx.amount;
      movimientosInternosCount += 1;
      continue;
    }

    if (tx.type === 'abono') {
      ingresosReales += tx.amount;
      const upperDesc = tx.rawDescription
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toUpperCase();
      if (SALARY_INCOME_RX.test(upperDesc)) {
        sueldosIngresos += tx.amount;
      } else {
        otrosIngresos += tx.amount;
      }
    } else {
      gastosReales += tx.amount;
      gastosCount += 1;
      if (tx.category === 'transferencias_terceros') {
        totalTransferenciasTerceros += tx.amount;
        transferenciasCount += 1;
      } else if (tx.category === 'costos_financieros') {
        costosFinancieros += tx.amount;
        costosFinancierosCount += 1;
      }
    }
  }

  const balanceNeto = ingresosReales - gastosReales;
  const savingsRate =
    ingresosReales > 0 ? (balanceNeto / ingresosReales) * 100 : null;

  return {
    ingresosReales,
    sueldosIngresos,
    otrosIngresos,
    gastosReales,
    gastosCount,
    balanceNeto,
    savingsRate,
    totalTransferenciasTerceros,
    transferenciasCount,
    costosFinancieros,
    costosFinancierosCount,
    movimientosInternosTotal,
    movimientosInternosCount,
  };
}

export function computeCategoryBreakdown(
  transactions: Transaction[],
  options: { includeTransfers?: boolean } = {}
): CategoryBreakdownItem[] {
  const includeTransfers = options.includeTransfers ?? true;
  const map = new Map<CategoryId, { amount: number; count: number }>();
  let totalExpenses = 0;

  for (const tx of transactions) {
    if (tx.type !== 'cargo' || tx.category === 'movimientos_internos') continue;
    if (!includeTransfers && tx.category === 'transferencias_terceros') {
      continue;
    }
    totalExpenses += tx.amount;
    const prev = map.get(tx.category) ?? { amount: 0, count: 0 };
    prev.amount += tx.amount;
    prev.count += 1;
    map.set(tx.category, prev);
  }

  const result: CategoryBreakdownItem[] = [];
  for (const [category, stats] of map.entries()) {
    const meta = CATEGORIES[category];
    result.push({
      category,
      label: meta.label,
      shortLabel: meta.shortLabel,
      color: meta.color,
      amount: stats.amount,
      count: stats.count,
      percentage: totalExpenses > 0 ? (stats.amount / totalExpenses) * 100 : 0,
    });
  }

  return result.sort((a, b) => b.amount - a.amount);
}

export function computeGastosHormigaSummary(
  transactions: Transaction[]
): GastosHormigaSummary {
  const realExpenses = transactions.filter(
    (t) => t.type === 'cargo' && t.category !== 'movimientos_internos'
  );
  const totalRealExpenses = realExpenses.reduce((s, t) => s + t.amount, 0);
  const hormigaTxs = realExpenses.filter((t) => t.category === 'gastos_hormiga');

  const total = hormigaTxs.reduce((s, t) => s + t.amount, 0);
  const count = hormigaTxs.length;
  const averageTicket = count > 0 ? Math.round(total / count) : 0;
  const percentageOfExpenses =
    totalRealExpenses > 0 ? (total / totalRealExpenses) * 100 : 0;

  const monthsCovered = countDistinctMonths(transactions);
  const monthlyAverage = Math.round(total / monthsCovered);
  const annualProjection = monthlyAverage * 12;

  const byMerchant = new Map<
    string,
    { merchant: string; amount: number; count: number }
  >();
  for (const tx of hormigaTxs) {
    const prev = byMerchant.get(tx.normalizedMerchant) ?? {
      merchant: tx.merchant,
      amount: 0,
      count: 0,
    };
    prev.amount += tx.amount;
    prev.count += 1;
    byMerchant.set(tx.normalizedMerchant, prev);
  }

  const topMerchants = Array.from(byMerchant.entries())
    .map(([normalizedMerchant, v]) => ({
      normalizedMerchant,
      merchant: v.merchant,
      amount: v.amount,
      count: v.count,
    }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 6);

  return {
    total,
    count,
    averageTicket,
    percentageOfExpenses,
    monthsCovered,
    monthlyAverage,
    annualProjection,
    topMerchants,
  };
}

export function computeMerchantRankings(transactions: Transaction[]): {
  topBySpend: MerchantRankingItem[];
  topByFrequency: MerchantRankingItem[];
} {
  const map = new Map<
    string,
    {
      merchant: string;
      categoryCounts: Map<CategoryId, number>;
      totalAmount: number;
      count: number;
    }
  >();

  for (const tx of transactions) {
    if (
      tx.type !== 'cargo' ||
      tx.category === 'movimientos_internos' ||
      tx.category === 'transferencias_terceros'
    ) {
      continue;
    }
    const existing = map.get(tx.normalizedMerchant) ?? {
      merchant: tx.merchant,
      categoryCounts: new Map<CategoryId, number>(),
      totalAmount: 0,
      count: 0,
    };
    existing.totalAmount += tx.amount;
    existing.count += 1;
    existing.categoryCounts.set(
      tx.category,
      (existing.categoryCounts.get(tx.category) ?? 0) + 1
    );
    map.set(tx.normalizedMerchant, existing);
  }

  const items: MerchantRankingItem[] = Array.from(map.entries()).map(
    ([normalizedMerchant, data]) => {
      let topCat: CategoryId = 'otros';
      let topCatCount = -1;
      for (const [cat, cnt] of data.categoryCounts.entries()) {
        if (cnt > topCatCount) {
          topCat = cat;
          topCatCount = cnt;
        }
      }
      return {
        merchant: data.merchant,
        normalizedMerchant,
        category: topCat,
        totalAmount: data.totalAmount,
        count: data.count,
        averageAmount: Math.round(data.totalAmount / data.count),
      };
    }
  );

  const topBySpend = [...items]
    .sort((a, b) => b.totalAmount - a.totalAmount || b.count - a.count)
    .slice(0, 10);

  const topByFrequency = [...items]
    .sort((a, b) => b.count - a.count || b.totalAmount - a.totalAmount)
    .slice(0, 10);

  return { topBySpend, topByFrequency };
}

export function computeTransferBreakdown(
  transactions: Transaction[]
): TransferRecipientSummary[] {
  const transfers = transactions.filter(
    (t) => t.type === 'cargo' && t.category === 'transferencias_terceros'
  );
  const totalAll = transfers.reduce((s, t) => s + t.amount, 0);

  const map = new Map<
    string,
    { recipient: string; count: number; totalAmount: number; dates: string[] }
  >();

  for (const tx of transfers) {
    const label = tx.recipient || tx.merchant;
    const key = tx.normalizedMerchant;
    const prev = map.get(key) ?? {
      recipient: label,
      count: 0,
      totalAmount: 0,
      dates: [],
    };
    prev.count += 1;
    prev.totalAmount += tx.amount;
    prev.dates.push(tx.date);
    map.set(key, prev);
  }

  return Array.from(map.entries())
    .map(([normalizedRecipient, v]) => ({
      recipient: v.recipient,
      normalizedRecipient,
      count: v.count,
      totalAmount: v.totalAmount,
      averageAmount: Math.round(v.totalAmount / v.count),
      percentage: totalAll > 0 ? (v.totalAmount / totalAll) * 100 : 0,
      dates: v.dates.sort(),
    }))
    .sort((a, b) => b.totalAmount - a.totalAmount || b.count - a.count);
}

const SUBSCRIPTION_OR_BILL_CATEGORIES = new Set<CategoryId>([
  'ocio_suscripciones',
  'telefono_internet',
  'cuentas_hogar',
]);

export function detectRecurringPayments(
  transactions: Transaction[]
): RecurringSummary {
  const groups = new Map<
    string,
    {
      merchant: string;
      category: CategoryId;
      amounts: number[];
      months: Set<string>;
      dates: string[];
      hasHint: boolean;
    }
  >();

  for (const tx of transactions) {
    if (
      tx.type !== 'cargo' ||
      tx.category === 'movimientos_internos' ||
      tx.category === 'transferencias_terceros'
    ) {
      continue;
    }

    const existing = groups.get(tx.normalizedMerchant) ?? {
      merchant: tx.merchant,
      category: tx.category,
      amounts: [],
      months: new Set<string>(),
      dates: [],
      hasHint: false,
    };
    existing.amounts.push(tx.amount);
    existing.months.add(tx.date.slice(0, 7));
    existing.dates.push(tx.date);
    if (tx.isRecurringHint) existing.hasHint = true;
    groups.set(tx.normalizedMerchant, existing);
  }

  const items: RecurringPaymentItem[] = [];

  for (const [normalizedMerchant, data] of groups.entries()) {
    const isBillCategory = SUBSCRIPTION_OR_BILL_CATEGORIES.has(data.category);
    const isInsurance =
      data.category === 'salud_seguros' &&
      (data.hasHint || /seguro|metlife|isapre/i.test(data.merchant));
    const isMultiMonthSimilar = (() => {
      if (data.months.size < 2) return false;
      const avg = data.amounts.reduce((a, b) => a + b, 0) / data.amounts.length;
      if (avg === 0) return false;
      return data.amounts.every((a) => Math.abs(a - avg) / avg <= 0.15);
    })();

    const isOneOffCinema =
      data.category === 'ocio_suscripciones' &&
      /cinemark|cineplanet|hoyts|cinepolis|puntoticket|ticketmaster/i.test(
        data.merchant
      ) &&
      data.months.size < 2;

    if (isOneOffCinema) continue;

    if (isBillCategory || isInsurance || data.hasHint || isMultiMonthSimilar) {
      const sum = data.amounts.reduce((a, b) => a + b, 0);
      const monthsCount = Math.max(1, data.months.size);
      const monthlyAmount = Math.round(sum / monthsCount);
      const sortedDates = [...data.dates].sort();

      let reason = 'Suscripción / Servicio';
      if (isInsurance) reason = 'Seguro / PAC recurrente';
      else if (data.category === 'cuentas_hogar') reason = 'Cuenta fija hogar';
      else if (data.category === 'telefono_internet') reason = 'Plan telecom';
      else if (isMultiMonthSimilar)
        reason = `Cobro mensual (${monthsCount} meses)`;

      items.push({
        merchant: data.merchant,
        normalizedMerchant,
        category: data.category,
        monthlyAmount,
        annualProjection: monthlyAmount * 12,
        occurrences: data.amounts.length,
        monthsCount,
        lastDate: sortedDates[sortedDates.length - 1],
        reason,
      });
    }
  }

  items.sort((a, b) => b.monthlyAmount - a.monthlyAmount);

  const totalMonthly = items.reduce((s, i) => s + i.monthlyAmount, 0);
  const totalAnnual = totalMonthly * 12;

  return { items, totalMonthly, totalAnnual };
}

const WEEKDAY_META = [
  { dayLabel: 'Lunes', shortLabel: 'Lun' },
  { dayLabel: 'Martes', shortLabel: 'Mar' },
  { dayLabel: 'Miércoles', shortLabel: 'Mié' },
  { dayLabel: 'Jueves', shortLabel: 'Jue' },
  { dayLabel: 'Viernes', shortLabel: 'Vie' },
  { dayLabel: 'Sábado', shortLabel: 'Sáb' },
  { dayLabel: 'Domingo', shortLabel: 'Dom' },
];

export function computeWeekdayFlow(
  transactions: Transaction[]
): WeekdayFlowItem[] {
  const buckets = WEEKDAY_META.map((m, idx) => ({
    dayIndex: idx,
    dayLabel: m.dayLabel,
    shortLabel: m.shortLabel,
    totalAmount: 0,
    count: 0,
    averageAmount: 0,
    isPeak: false,
  }));

  for (const tx of transactions) {
    if (tx.type !== 'cargo' || tx.category === 'movimientos_internos') continue;
    const [y, m, d] = tx.date.split('-').map(Number);
    if (!y || !m || !d) continue;
    const jsDay = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // 0=Sun..6=Sat
    const monIdx = (jsDay + 6) % 7; // 0=Mon..6=Sun
    buckets[monIdx].totalAmount += tx.amount;
    buckets[monIdx].count += 1;
  }

  let maxAmount = 0;
  for (const b of buckets) {
    b.averageAmount = b.count > 0 ? Math.round(b.totalAmount / b.count) : 0;
    if (b.totalAmount > maxAmount) maxAmount = b.totalAmount;
  }

  if (maxAmount > 0) {
    for (const b of buckets) {
      b.isPeak = b.totalAmount === maxAmount;
    }
  }

  return buckets;
}

export function computeMonthlyEvolution(
  transactions: Transaction[]
): MonthlyEvolutionItem[] {
  const byMonth = new Map<string, Transaction[]>();

  for (const tx of transactions) {
    const ym = tx.date.slice(0, 7);
    if (!/^\d{4}-\d{2}$/.test(ym)) continue;
    const arr = byMonth.get(ym) ?? [];
    arr.push(tx);
    byMonth.set(ym, arr);
  }

  return Array.from(byMonth.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([month, txs]) => {
      const kpis = computeKpis(txs);
      return {
        month,
        label: formatMonthLabel(month),
        shortLabel: formatShortMonthLabel(month),
        ingresos: kpis.ingresosReales,
        gastos: kpis.gastosReales,
        balance: kpis.balanceNeto,
        savingsRate: kpis.savingsRate,
        transactionCount: txs.length,
      };
    });
}

export function computePeriodComparison(
  transactions: Transaction[],
  monthA: string,
  monthB: string
): PeriodComparisonResult {
  const txsA = transactions.filter((t) => t.date.startsWith(monthA));
  const txsB = transactions.filter((t) => t.date.startsWith(monthB));

  const kpisA = computeKpis(txsA);
  const kpisB = computeKpis(txsB);

  const mapA = new Map<CategoryId, number>();
  const mapB = new Map<CategoryId, number>();

  for (const tx of txsA) {
    if (tx.type !== 'cargo' || tx.category === 'movimientos_internos') continue;
    mapA.set(tx.category, (mapA.get(tx.category) ?? 0) + tx.amount);
  }
  for (const tx of txsB) {
    if (tx.type !== 'cargo' || tx.category === 'movimientos_internos') continue;
    mapB.set(tx.category, (mapB.get(tx.category) ?? 0) + tx.amount);
  }

  const allCats = new Set<CategoryId>([...mapA.keys(), ...mapB.keys()]);
  const categories: PeriodCategoryDiff[] = Array.from(allCats)
    .map((cat) => {
      const meta = CATEGORIES[cat];
      const amountA = mapA.get(cat) ?? 0;
      const amountB = mapB.get(cat) ?? 0;
      const diffAmount = amountA - amountB;
      const diffPct = amountB > 0 ? (diffAmount / amountB) * 100 : null;
      return {
        category: cat,
        label: meta.label,
        shortLabel: meta.shortLabel,
        color: meta.color,
        amountA,
        amountB,
        diffAmount,
        diffPct,
      };
    })
    .sort((a, b) => Math.abs(b.diffAmount) - Math.abs(a.diffAmount));

  return {
    monthA,
    monthB,
    kpisA,
    kpisB,
    ingresosDiff: kpisA.ingresosReales - kpisB.ingresosReales,
    ingresosDiffPct: calcPctDelta(kpisA.ingresosReales, kpisB.ingresosReales),
    gastosDiff: kpisA.gastosReales - kpisB.gastosReales,
    gastosDiffPct: calcPctDelta(kpisA.gastosReales, kpisB.gastosReales),
    balanceDiff: kpisA.balanceNeto - kpisB.balanceNeto,
    categories,
  };
}
