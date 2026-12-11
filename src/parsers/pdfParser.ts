import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import type { AccountType, ParsedStatementResult, RawParsedTransaction } from '../types/finance';
import { parseChileanAmount, parseFullDateString, parseStatementDate } from './utils';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export interface PdfTextItem {
  str: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

interface ColumnLayout {
  headerMinY: number;
  fechaX: number;
  fechaRight: number;
  detalleMinX: number;
  sucursalX?: number;
  doctoX?: number;
  minAmountX: number;
  cargosAbonosSplit: number;
  abonosSaldoSplit: number;
}

interface TextRow {
  y: number;
  items: PdfTextItem[];
}

const Y_TOLERANCE = 3.5;

function norm(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function detectMetadataFromPages(pages: PdfTextItem[][]): {
  bankName: string;
  accountType: AccountType;
  periodStart?: string;
  periodEnd?: string;
} {
  // Scan only for non-PII statement period, bank name, and account type.
  // Never store customer name, email, RUT, phone, or account number.
  const firstPage = pages[0] ?? [];
  const rows = groupItemsByY(firstPage, 4);

  let bankName = 'Banco de Chile';
  let accountType: AccountType = 'cuenta_corriente';
  let periodStart: string | undefined;
  let periodEnd: string | undefined;

  const fullFirstText = norm(firstPage.map((i) => i.str).join(' '));
  if (/BANCO\s+DE\s+CHILE|BANCOCHILE/.test(fullFirstText)) {
    bankName = 'Banco de Chile';
  } else if (/SANTANDER/.test(fullFirstText)) {
    bankName = 'Banco Santander';
  } else if (/BCI\b|CREDITO\s+E\s+INVERSIONES/.test(fullFirstText)) {
    bankName = 'Banco BCI';
  } else if (/SCOTIABANK/.test(fullFirstText)) {
    bankName = 'Scotiabank';
  } else if (/ITAU/.test(fullFirstText)) {
    bankName = 'Banco Itaú';
  } else if (/BANCOESTADO|BANCO\s+ESTADO/.test(fullFirstText)) {
    bankName = 'BancoEstado';
  }

  if (/CUENTA\s+VISTA|FAN\b|CUENTA\s+RUT/.test(fullFirstText)) {
    accountType = 'cuenta_vista';
  } else if (/TARJETA\s+DE\s+CREDITO/.test(fullFirstText)) {
    accountType = 'tarjeta_credito';
  } else if (/CUENTA\s+CORRIENTE/.test(fullFirstText)) {
    accountType = 'cuenta_corriente';
  }

  for (const row of rows) {
    const line = norm(row.items.map((i) => i.str).join(' '));
    const desdeMatch = line.match(/DESDE\s*:?\s*(\d{2}[/-]\d{2}[/-]\d{2,4})/);
    if (desdeMatch && !periodStart) {
      periodStart = parseFullDateString(desdeMatch[1]) ?? undefined;
    }
    const hastaMatch = line.match(/HASTA\s*:?\s*(\d{2}[/-]\d{2}[/-]\d{2,4})/);
    if (hastaMatch && !periodEnd) {
      periodEnd = parseFullDateString(hastaMatch[1]) ?? undefined;
    }
  }

  // Fallback: check inline items if DESDE and date were slightly offset vertically
  if (!periodStart || !periodEnd) {
    const allDates: string[] = [];
    for (const item of firstPage) {
      const m = item.str.trim().match(/^\d{2}[/-]\d{2}[/-]\d{4}$/);
      if (m) {
        const parsed = parseFullDateString(m[0]);
        if (parsed) allDates.push(parsed);
      }
    }
    if (allDates.length >= 2) {
      allDates.sort();
      if (!periodStart) periodStart = allDates[0];
      if (!periodEnd) periodEnd = allDates[allDates.length - 1];
    }
  }

  return { bankName, accountType, periodStart, periodEnd };
}

export function groupItemsByY(
  items: PdfTextItem[],
  tolerance: number = Y_TOLERANCE
): TextRow[] {
  const nonEmpty = items.filter((it) => it.str.trim().length > 0);
  const sorted = [...nonEmpty].sort((a, b) => b.y - a.y || a.x - b.x);

  const rows: TextRow[] = [];
  for (const item of sorted) {
    const existing = rows.find((r) => Math.abs(r.y - item.y) <= tolerance);
    if (existing) {
      existing.items.push(item);
    } else {
      rows.push({ y: item.y, items: [item] });
    }
  }

  for (const row of rows) {
    row.items.sort((a, b) => a.x - b.x);
  }
  return rows;
}

function detectColumnLayout(items: PdfTextItem[]): ColumnLayout | null {
  const fechaItems = items.filter((it) => /^FECHA\b/.test(norm(it.str)));
  const detalleItems = items.filter((it) =>
    /DETALLE\s+DE\s+TRANSACCION|^DETALLE$|^DESCRIPCION$|^GLOSA$/.test(norm(it.str))
  );

  let anchorY: number | null = null;
  let fechaItem: PdfTextItem | undefined;
  let detalleItem: PdfTextItem | undefined;

  for (const f of fechaItems) {
    const matchD = detalleItems.find((d) => Math.abs(d.y - f.y) <= 18);
    if (matchD) {
      anchorY = (f.y + matchD.y) / 2;
      fechaItem = f;
      detalleItem = matchD;
      break;
    }
  }

  if (anchorY === null || !fechaItem || !detalleItem) {
    return null;
  }

  // Collect all header tokens within the vertical header band (2 lines possible, e.g. FECHA / DIA/MES)
  const bandItems = items.filter(
    (it) => it.y <= anchorY! + 12 && it.y >= anchorY! - 22
  );
  const headerMinY = Math.min(...bandItems.map((i) => i.y));

  const findTokens = (rx: RegExp): PdfTextItem[] =>
    bandItems.filter((it) => rx.test(norm(it.str)));

  const getBounds = (
    tokens: PdfTextItem[]
  ): { left: number; right: number; center: number } | null => {
    if (tokens.length === 0) return null;
    const left = Math.min(...tokens.map((t) => t.x));
    const right = Math.max(...tokens.map((t) => t.x + t.width));
    return { left, right, center: (left + right) / 2 };
  };

  const sucursalBounds = getBounds(findTokens(/^SUCURSAL$/));
  const doctoBounds = getBounds(findTokens(/DOCTO|DOCUMENTO/));
  const cargosBounds = getBounds(findTokens(/CARGOS|CHEQUES|^DEBE$|^RETIROS$/));
  const abonosBounds = getBounds(findTokens(/ABONOS|DEPOSITOS|^HABER$/));
  const saldoBounds = getBounds(findTokens(/^SALDO$/));

  if (!cargosBounds || !abonosBounds) {
    return null;
  }

  const cargosAbonosSplit =
    cargosBounds.right < abonosBounds.left
      ? (cargosBounds.right + abonosBounds.left) / 2
      : (cargosBounds.center + abonosBounds.center) / 2;

  let abonosSaldoSplit = abonosBounds.right + 45;
  if (saldoBounds) {
    abonosSaldoSplit =
      abonosBounds.right < saldoBounds.left
        ? (abonosBounds.right + saldoBounds.left) / 2
        : (abonosBounds.center + saldoBounds.center) / 2;
  }

  // minAmountX must strictly separate N° DOCTO / SUCURSAL / DETALLE numbers from CARGOS
  let minAmountX = cargosBounds.left - 16;
  if (doctoBounds) {
    minAmountX = Math.max(
      doctoBounds.right + 4,
      Math.min(cargosBounds.left - 12, (doctoBounds.right + cargosBounds.left) / 2)
    );
  } else if (sucursalBounds) {
    minAmountX = Math.max(sucursalBounds.right + 4, cargosBounds.left - 18);
  }

  const fechaBandItems = bandItems.filter((it) =>
    /FECHA|DIA\/MES/.test(norm(it.str))
  );
  const fechaRight =
    fechaBandItems.length > 0
      ? Math.max(...fechaBandItems.map((f) => f.x + f.width))
      : fechaItem.x + fechaItem.width;

  // Detail text in Banco de Chile PDFs is left-aligned right after FECHA,
  // whereas the "DETALLE DE TRANSACCION" header is centered much further right.
  const detalleMinX = Math.min(detalleItem.x - 24, fechaRight + 2);

  return {
    headerMinY,
    fechaX: fechaItem.x,
    fechaRight,
    detalleMinX,
    sucursalX: sucursalBounds?.left,
    doctoX: doctoBounds?.left,
    minAmountX,
    cargosAbonosSplit,
    abonosSaldoSplit,
  };
}

function detectFooterBoundaryY(items: PdfTextItem[], headerMinY: number): number {
  const footerKeywords = [
    /RETENCION\s+A\s+1\s+DIA/,
    /RETENCION\s+A\s+MAS\s+DE\s+1\s+DIA/,
    /SALDO\s+DISPONIBLE\s+A\s+LA\s+FECHA/,
    /ANTES\s+DE\s+VIAJAR/,
    /CMFCHILE\.CL/,
    /^OTROS\s+ABONOS$/,
    /^OTROS\s+CARGOS$/,
    /GIROS\s+CAJERO\s+AUTOMATICO/,
  ];

  let maxFooterY = -Infinity;
  for (const it of items) {
    if (it.y >= headerMinY - 4) continue;
    const text = norm(it.str);
    if (footerKeywords.some((rx) => rx.test(text))) {
      if (it.y > maxFooterY) {
        maxFooterY = it.y;
      }
    }
  }
  return maxFooterY;
}

function isIgnoredSummaryDetail(detailUpper: string): boolean {
  return (
    /\bSALDO\s+INICIAL\b/.test(detailUpper) ||
    /\bSALDO\s+FINAL\b/.test(detailUpper) ||
    /\bSALDO\s+ANTERIOR\b/.test(detailUpper)
  );
}

export function parsePdfPagesItems(pages: PdfTextItem[][]): ParsedStatementResult {
  const meta = detectMetadataFromPages(pages);
  const transactions: RawParsedTransaction[] = [];
  const warnings: string[] = [];

  for (let pageIdx = 0; pageIdx < pages.length; pageIdx++) {
    const pageItems = pages[pageIdx];
    const layout = detectColumnLayout(pageItems);
    if (!layout) {
      warnings.push(`Página ${pageIdx + 1}: no se detectó tabla de movimientos.`);
      continue;
    }

    const footerY = detectFooterBoundaryY(pageItems, layout.headerMinY);
    const bodyItems = pageItems.filter(
      (it) => it.y < layout.headerMinY - 3 && it.y > footerY + 2
    );

    const rows = groupItemsByY(bodyItems, Y_TOLERANCE);
    const sucursalMinX = layout.sucursalX
      ? Math.max(layout.detalleMinX + 40, layout.sucursalX - 24)
      : undefined;
    const detalleMaxX = sucursalMinX
      ? sucursalMinX - 2
      : layout.minAmountX - 4;

    let lastTx: RawParsedTransaction | null = null;

    for (const row of rows) {
      const firstItem = row.items[0];
      if (!firstItem) continue;

      const firstToken = firstItem.str.trim();
      const dateMatch = firstToken.match(/^(\d{2}[/-]\d{2}(?:[/-]\d{2,4})?)$/);
      const isDateColumn =
        dateMatch !== null && Math.abs(firstItem.x - layout.fechaX) <= 35;

      const detailItems = row.items.filter(
        (it) =>
          it.x >= layout.detalleMinX &&
          it.x < detalleMaxX &&
          !(isDateColumn && it === firstItem)
      );
      const detailText = detailItems
        .map((i) => i.str.trim())
        .filter(Boolean)
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();

      const branchItems = sucursalMinX
        ? row.items.filter(
            (it) =>
              it.x >= sucursalMinX &&
              it.x < (layout.doctoX ?? layout.minAmountX) - 4
          )
        : [];
      const branchText = branchItems
        .map((i) => i.str.trim())
        .filter(Boolean)
        .join(' ')
        .trim();

      const amountItems = row.items.filter((it) => it.x >= layout.minAmountX);

      let cargo = 0;
      let abono = 0;
      let balance: number | undefined;

      for (const amtItem of amountItems) {
        const parsedAmt = parseChileanAmount(amtItem.str);
        if (parsedAmt === null) continue;

        const rightEdge = amtItem.x + amtItem.width;
        const centerX = amtItem.x + amtItem.width / 2;
        const refX = amtItem.width > 0 ? (rightEdge + centerX) / 2 : amtItem.x;

        if (refX < layout.cargosAbonosSplit) {
          cargo = parsedAmt;
        } else if (refX < layout.abonosSaldoSplit) {
          abono = parsedAmt;
        } else {
          balance = parsedAmt;
        }
      }

      if (isDateColumn && dateMatch) {
        const detailUpper = norm(detailText);
        if (isIgnoredSummaryDetail(detailUpper)) {
          lastTx = null;
          continue;
        }

        const isoDate = parseStatementDate(
          dateMatch[1],
          meta.periodStart,
          meta.periodEnd
        );
        if (!isoDate) continue;

        if (cargo > 0 || abono > 0) {
          const tx: RawParsedTransaction = {
            date: isoDate,
            rawDescription: detailText || 'Movimiento sin glosa',
            branch: branchText || undefined,
            cargo,
            abono,
            balance,
            page: pageIdx + 1,
          };
          transactions.push(tx);
          lastTx = tx;
        } else {
          lastTx = null;
        }
      } else if (lastTx && detailText && cargo === 0 && abono === 0) {
        // Multi-line continuation of the previous transaction description
        // e.g. "0045306277", "POR ORDEN DE:", "DETALLE:LIDER CL COMPRA DIRECTA"
        const upper = norm(detailText);
        if (
          !isIgnoredSummaryDetail(upper) &&
          !/^\d{6,14}$/.test(detailText) &&
          !/^POR\s+ORDEN\s+DE\s*:?$/.test(upper)
        ) {
          lastTx.rawDescription = `${lastTx.rawDescription} ${detailText}`.trim();
        }
      }
    }
  }

  return {
    bankName: meta.bankName,
    accountType: meta.accountType,
    periodStart: meta.periodStart,
    periodEnd: meta.periodEnd,
    transactions,
    warnings,
  };
}

export async function parsePdfStatement(file: File): Promise<ParsedStatementResult> {
  const buffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buffer) });
  const pdf = await loadingTask.promise;

  const pages: PdfTextItem[][] = [];
  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p);
    const content = await page.getTextContent();
    const items: PdfTextItem[] = [];
    for (const rawItem of content.items) {
      if ('str' in rawItem && Array.isArray(rawItem.transform)) {
        items.push({
          str: rawItem.str,
          x: Number(rawItem.transform[4]) || 0,
          y: Number(rawItem.transform[5]) || 0,
          width: Number(rawItem.width) || 0,
          height: Number(rawItem.height) || 0,
        });
      }
    }
    pages.push(items);
  }

  const result = parsePdfPagesItems(pages);
  if (result.transactions.length === 0) {
    throw new Error(
      'No se encontraron movimientos legibles en el PDF. Verifica que sea una cartola digital con texto seleccionable (no escaneada).'
    );
  }
  return result;
}
