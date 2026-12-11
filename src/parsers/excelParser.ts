import * as XLSX from 'xlsx';
import type {
  AccountType,
  ParsedStatementResult,
  RawParsedTransaction,
} from '../types/finance';
import {
  parseChileanAmount,
  parseFullDateString,
  parseSignedChileanAmount,
  parseStatementDate,
} from './utils';

function normHeader(val: unknown): string {
  if (val === null || val === undefined) return '';
  return String(val)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

interface ColumnMap {
  headerRowIdx: number;
  dateIdx: number;
  detailIdx: number;
  branchIdx: number;
  cargoIdx: number;
  abonoIdx: number;
  amountIdx: number;
  typeIdx: number;
  balanceIdx: number;
}

function findHeaderRow(rows: unknown[][]): ColumnMap | null {
  const maxScan = Math.min(rows.length, 40);

  for (let r = 0; r < maxScan; r++) {
    const row = rows[r];
    if (!Array.isArray(row)) continue;

    let dateIdx = -1;
    let detailIdx = -1;
    let branchIdx = -1;
    let cargoIdx = -1;
    let abonoIdx = -1;
    let amountIdx = -1;
    let typeIdx = -1;
    let balanceIdx = -1;

    for (let c = 0; c < row.length; c++) {
      const h = normHeader(row[c]);
      if (!h) continue;

      if (dateIdx === -1 && /\b(fecha|fec|date)\b/.test(h)) {
        dateIdx = c;
      } else if (
        detailIdx === -1 &&
        /(detalle|descripcion|glosa|movimiento|transaccion|concepto|comercio)/.test(h)
      ) {
        detailIdx = c;
      } else if (branchIdx === -1 && /(sucursal|canal|ciudad|oficina)/.test(h)) {
        branchIdx = c;
      } else if (
        cargoIdx === -1 &&
        /(cargo|cargos|cheque|giro|debe|egreso|retiro)/.test(h)
      ) {
        cargoIdx = c;
      } else if (
        abonoIdx === -1 &&
        /(abono|abonos|deposito|depositos|haber|ingreso)/.test(h)
      ) {
        abonoIdx = c;
      } else if (amountIdx === -1 && /\b(monto|importe|valor)\b/.test(h)) {
        amountIdx = c;
      } else if (typeIdx === -1 && /\b(tipo|naturaleza)\b/.test(h)) {
        typeIdx = c;
      } else if (balanceIdx === -1 && /\b(saldo|balance)\b/.test(h)) {
        balanceIdx = c;
      }
    }

    const hasAmountCol = cargoIdx !== -1 || abonoIdx !== -1 || amountIdx !== -1;
    if (dateIdx !== -1 && detailIdx !== -1 && hasAmountCol) {
      return {
        headerRowIdx: r,
        dateIdx,
        detailIdx,
        branchIdx,
        cargoIdx,
        abonoIdx,
        amountIdx,
        typeIdx,
        balanceIdx,
      };
    }
  }

  return null;
}

function extractDateFromCell(val: unknown): string | null {
  if (typeof val === 'number' && val > 25000 && val < 70000) {
    return parseStatementDate(val);
  }
  if (val instanceof Date) {
    return parseStatementDate(val);
  }
  if (typeof val !== 'string') return null;

  const trimmed = val.trim();
  const direct = parseFullDateString(trimmed);
  if (direct) return direct;

  // Embedded full date inside label text, e.g. "Fecha de Emisión: 30/11/2026"
  const match = trimmed.match(/(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})/);
  if (match) {
    return parseFullDateString(match[1]);
  }
  const isoMatch = trimmed.match(/(\d{4}[/-]\d{1,2}[/-]\d{1,2})/);
  if (isoMatch) {
    return parseFullDateString(isoMatch[1]);
  }
  return null;
}

function extractDateFromFileName(fileName: string): string | null {
  // e.g. cartola_30112026.xls (DDMMYYYY)
  const ddmmyyyy = fileName.match(/(?<!\d)(\d{2})(\d{2})(20\d{2})(?!\d)/);
  if (ddmmyyyy) {
    const [, dd, mm, yyyy] = ddmmyyyy;
    const d = Number(dd);
    const m = Number(mm);
    if (d >= 1 && d <= 31 && m >= 1 && m <= 12) {
      return `${yyyy}-${mm}-${dd}`;
    }
  }
  // e.g. cartola_2026-11-30.xlsx or cartola_20261130.xlsx
  const yyyymmdd = fileName.match(/(?<!\d)(20\d{2})[-_]?(\d{2})[-_]?(\d{2})(?!\d)/);
  if (yyyymmdd) {
    const [, yyyy, mm, dd] = yyyymmdd;
    const d = Number(dd);
    const m = Number(mm);
    if (d >= 1 && d <= 31 && m >= 1 && m <= 12) {
      return `${yyyy}-${mm}-${dd}`;
    }
  }
  return null;
}

function subtractOneMonthIso(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const prevMonth = m === 1 ? 12 : m - 1;
  const prevYear = m === 1 ? y - 1 : y;
  const clampedDay = Math.min(d, 28);
  return `${prevYear}-${String(prevMonth).padStart(2, '0')}-${String(
    clampedDay
  ).padStart(2, '0')}`;
}

function detectExcelMetadata(
  rows: unknown[][],
  headerRowIdx: number,
  fileName: string
): {
  bankName: string;
  accountType: AccountType;
  periodStart?: string;
  periodEnd?: string;
} {
  let desdeDate: string | undefined;
  let hastaDate: string | undefined;
  let emissionDate: string | undefined;

  const allTextTokens: string[] = [];

  // Scan pre-header rows for period metadata and bank indicators (never storing PII)
  for (let r = 0; r < headerRowIdx; r++) {
    const row = rows[r];
    if (!Array.isArray(row)) continue;

    for (let c = 0; c < row.length; c++) {
      const cell = row[c];
      const norm = normHeader(cell);
      if (!norm) continue;
      allTextTokens.push(norm);

      const findNearbyDate = (): string | null => {
        const inline = extractDateFromCell(cell);
        if (inline) return inline;
        for (let offset = 1; offset <= 3; offset++) {
          if (c + offset < row.length) {
            const candidate = extractDateFromCell(row[c + offset]);
            if (candidate) return candidate;
          }
        }
        return null;
      };

      if (!emissionDate && /fecha\s*(?:de\s*)?emision/.test(norm)) {
        emissionDate = findNearbyDate() ?? undefined;
      } else if (!desdeDate && /\bdesde\b/.test(norm)) {
        desdeDate = findNearbyDate() ?? undefined;
      } else if (!hastaDate && /\bhasta\b/.test(norm)) {
        hastaDate = findNearbyDate() ?? undefined;
      }
    }
  }

  // Also scan footer rows (after transactions) for bank branding like "©2023 Banco de Chile"
  for (let r = Math.max(headerRowIdx, rows.length - 12); r < rows.length; r++) {
    const row = rows[r];
    if (!Array.isArray(row)) continue;
    for (const cell of row) {
      const norm = normHeader(cell);
      if (norm) allTextTokens.push(norm);
    }
  }

  // Include header row text to recognize Banco de Chile Excel columns ("cargos (pesos)", "canal o sucursal")
  const headerRow = rows[headerRowIdx];
  if (Array.isArray(headerRow)) {
    for (const cell of headerRow) {
      const norm = normHeader(cell);
      if (norm) allTextTokens.push(norm);
    }
  }

  const combinedText = `${normHeader(fileName)} ${allTextTokens.join(' ')}`;

  const isBancoDeChile =
    /banco\s+de\s+chile|bancochile|detalle\s+cartola\s+historica|folio\s+cartola|cargos\s*\(pesos\)/.test(
      combinedText
    );

  let bankName = isBancoDeChile ? 'Banco de Chile' : 'Cartola Excel/CSV';
  if (!isBancoDeChile) {
    if (/santander/.test(combinedText)) bankName = 'Banco Santander';
    else if (/\bbci\b|credito\s+e\s+inversiones/.test(combinedText))
      bankName = 'Banco BCI';
    else if (/scotiabank/.test(combinedText)) bankName = 'Scotiabank';
    else if (/itau/.test(combinedText)) bankName = 'Banco Itaú';
    else if (/bancoestado|banco\s+estado/.test(combinedText))
      bankName = 'BancoEstado';
  }

  // Detect account type carefully (do NOT confuse "Línea de Crédito" on Cuenta Corriente with Tarjeta de Crédito)
  let accountType: AccountType = isBancoDeChile ? 'cuenta_corriente' : 'otra';
  if (/cuenta\s*vista|\bfan\b|cuenta\s*rut|\bvista\b/.test(combinedText)) {
    accountType = 'cuenta_vista';
  } else if (
    /tarjeta\s+de\s+credito|\bvisa\b|\bmastercard\b|\btc\b/.test(
      normHeader(fileName)
    ) ||
    /tarjeta\s+de\s+credito/.test(combinedText)
  ) {
    accountType = 'tarjeta_credito';
  } else if (/cuenta\s*corriente|\bcc\b/.test(combinedText)) {
    accountType = 'cuenta_corriente';
  }

  // Resolve periodEnd & periodStart
  const fileDate = extractDateFromFileName(fileName) ?? undefined;
  const periodEnd = hastaDate ?? emissionDate ?? fileDate;
  let periodStart = desdeDate;

  if (!periodStart && periodEnd) {
    periodStart = subtractOneMonthIso(periodEnd);
  }

  return { bankName, accountType, periodStart, periodEnd };
}

export function parseSheetRows(
  rows: unknown[][],
  fileName: string = 'cartola.xlsx'
): ParsedStatementResult {
  const cols = findHeaderRow(rows);
  if (!cols) {
    throw new Error(
      'No se pudieron detectar las columnas de Fecha, Detalle y Cargo/Abono en el archivo Excel/CSV.'
    );
  }

  const meta = detectExcelMetadata(rows, cols.headerRowIdx, fileName);
  let periodStart = meta.periodStart;
  const periodEnd = meta.periodEnd;

  const transactions: RawParsedTransaction[] = [];

  for (let r = cols.headerRowIdx + 1; r < rows.length; r++) {
    const row = rows[r];
    if (!Array.isArray(row)) continue;

    const rawDate = row[cols.dateIdx];
    const rawDetail = String(row[cols.detailIdx] ?? '')
      .replace(/\s+/g, ' ')
      .trim();
    if (!rawDetail) continue;

    const upperDetail = normHeader(rawDetail).toUpperCase();

    // Capture exact SALDO INICIAL date to refine periodStart if available
    if (/SALDO\s+INICIAL|SALDO\s+ANTERIOR/.test(upperDetail)) {
      const initialDate = parseStatementDate(rawDate, periodStart, periodEnd);
      if (initialDate) {
        periodStart = initialDate;
      }
      continue;
    }

    if (/SALDO\s+FINAL|^TOTAL\b/.test(upperDetail)) {
      continue;
    }

    const date = parseStatementDate(rawDate, periodStart, periodEnd);
    if (!date) continue;

    const branch =
      cols.branchIdx !== -1
        ? String(row[cols.branchIdx] ?? '').trim() || undefined
        : undefined;

    let cargo = 0;
    let abono = 0;

    if (cols.cargoIdx !== -1 || cols.abonoIdx !== -1) {
      if (cols.cargoIdx !== -1) {
        cargo = parseChileanAmount(row[cols.cargoIdx]) ?? 0;
      }
      if (cols.abonoIdx !== -1) {
        abono = parseChileanAmount(row[cols.abonoIdx]) ?? 0;
      }
    } else if (cols.amountIdx !== -1) {
      const signed = parseSignedChileanAmount(row[cols.amountIdx]);
      if (signed !== null) {
        const typeStr =
          cols.typeIdx !== -1 ? normHeader(row[cols.typeIdx]) : '';
        if (
          typeStr.includes('abono') ||
          typeStr.includes('ingreso') ||
          typeStr.includes('haber')
        ) {
          abono = Math.abs(signed);
        } else if (
          typeStr.includes('cargo') ||
          typeStr.includes('egreso') ||
          typeStr.includes('debe')
        ) {
          cargo = Math.abs(signed);
        } else if (signed < 0) {
          cargo = Math.abs(signed);
        } else {
          cargo = Math.abs(signed);
        }
      }
    }

    if (cargo === 0 && abono === 0) continue;

    const balance =
      cols.balanceIdx !== -1
        ? parseChileanAmount(row[cols.balanceIdx]) ?? undefined
        : undefined;

    transactions.push({
      date,
      rawDescription: rawDetail,
      branch,
      cargo,
      abono,
      balance,
    });
  }

  if (transactions.length === 0) {
    throw new Error(
      'El archivo no contiene movimientos válidos después de los encabezados.'
    );
  }

  const dates = transactions.map((t) => t.date).sort();

  return {
    bankName: meta.bankName,
    accountType: meta.accountType,
    periodStart: periodStart ?? dates[0],
    periodEnd: periodEnd ?? dates[dates.length - 1],
    transactions,
    warnings: [],
  };
}

export async function parseExcelOrCsvStatement(
  file: File
): Promise<ParsedStatementResult> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array', cellDates: false });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) {
    throw new Error('El archivo Excel/CSV está vacío.');
  }
  const sheet = workbook.Sheets[firstSheetName];
  const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
    header: 1,
    raw: true,
    defval: '',
  });
  return parseSheetRows(rows, file.name);
}
