export function parseChileanAmount(raw: unknown): number | null {
  if (typeof raw === 'number') {
    if (!Number.isFinite(raw)) return null;
    return Math.round(Math.abs(raw));
  }
  if (typeof raw !== 'string') return null;

  const str = raw.trim();
  if (!str) return null;

  // Reject things that look like dates or long account IDs without separators
  if (/^\d{2}\/\d{2}(?:\/\d{2,4})?$/.test(str)) return null;

  // Must contain at least one digit and only valid currency characters
  if (!/^[$-+\s\d.,()]+$/.test(str)) return null;

  const cleaned = str.replace(/[$\s()]/g, '');
  if (!cleaned || !/\d/.test(cleaned)) return null;

  // Chilean format uses '.' as thousands separator and optionally ',' as decimal
  // e.g. "120.000", "1.716.028", "353", "-5.000", "14.500,00"
  let normalized = cleaned;
  if (/^-?\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(cleaned)) {
    normalized = cleaned.replace(/\./g, '').replace(',', '.');
  } else if (/^-?\d+(,\d{1,2})$/.test(cleaned)) {
    normalized = cleaned.replace(',', '.');
  } else if (/^-?\d{1,3}(,\d{3})+(\.\d{1,2})?$/.test(cleaned)) {
    // US-formatted CSV fallback: 1,234.56
    normalized = cleaned.replace(/,/g, '');
  } else {
    normalized = cleaned.replace(/[.,](?=\d{3}(?:\D|$))/g, '');
  }

  const num = Number(normalized);
  if (!Number.isFinite(num)) return null;
  return Math.round(Math.abs(num));
}

export function parseSignedChileanAmount(raw: unknown): number | null {
  if (typeof raw === 'number') {
    return Number.isFinite(raw) ? Math.round(raw) : null;
  }
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  const isNegative =
    trimmed.startsWith('-') ||
    (trimmed.startsWith('(') && trimmed.endsWith(')'));
  const abs = parseChileanAmount(trimmed);
  if (abs === null) return null;
  return isNegative ? -abs : abs;
}

export function parseFullDateString(raw: string): string | null {
  const s = raw.trim();
  // DD/MM/YYYY or DD-MM-YYYY
  const dmy = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})$/);
  if (dmy) {
    const day = dmy[1].padStart(2, '0');
    const month = dmy[2].padStart(2, '0');
    const year = dmy[3].length === 2 ? `20${dmy[3]}` : dmy[3];
    const mNum = Number(month);
    const dNum = Number(day);
    if (mNum >= 1 && mNum <= 12 && dNum >= 1 && dNum <= 31) {
      return `${year}-${month}-${day}`;
    }
  }
  // YYYY-MM-DD or YYYY/MM/DD
  const ymd = s.match(/^(\d{4})[/-](\d{1,2})[/-](\d{1,2})$/);
  if (ymd) {
    const year = ymd[1];
    const month = ymd[2].padStart(2, '0');
    const day = ymd[3].padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  return null;
}

export function parseStatementDate(
  raw: unknown,
  periodStart?: string,
  periodEnd?: string
): string | null {
  if (typeof raw === 'number' && raw > 25000 && raw < 70000) {
    // Excel serial date (days since 1899-12-30)
    const utcDays = Math.floor(raw - 25569);
    const date = new Date(utcDays * 86400 * 1000);
    if (!Number.isNaN(date.getTime())) {
      const y = date.getUTCFullYear();
      const m = String(date.getUTCMonth() + 1).padStart(2, '0');
      const d = String(date.getUTCDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    }
  }

  if (raw instanceof Date && !Number.isNaN(raw.getTime())) {
    const y = raw.getFullYear();
    const m = String(raw.getMonth() + 1).padStart(2, '0');
    const d = String(raw.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  if (typeof raw !== 'string') return null;
  const s = raw.trim();

  const full = parseFullDateString(s);
  if (full) return full;

  // DD/MM (typical Banco de Chile table row)
  const dm = s.match(/^(\d{1,2})[/-](\d{1,2})$/);
  if (!dm) return null;

  const dayNum = Number(dm[1]);
  const monthNum = Number(dm[2]);
  if (monthNum < 1 || monthNum > 12 || dayNum < 1 || dayNum > 31) return null;

  const day = String(dayNum).padStart(2, '0');
  const month = String(monthNum).padStart(2, '0');

  let year = new Date().getFullYear();
  if (periodStart && periodEnd) {
    const startYear = Number(periodStart.slice(0, 4));
    const startMonth = Number(periodStart.slice(5, 7));
    const endYear = Number(periodEnd.slice(0, 4));
    const endMonth = Number(periodEnd.slice(5, 7));
    if (startYear === endYear) {
      year = endYear;
    } else {
      // Cross-year statement (e.g. Dec 2025 -> Jan 2026)
      year = monthNum >= startMonth ? startYear : endYear;
      if (monthNum <= endMonth && monthNum < startMonth) {
        year = endYear;
      }
    }
  } else if (periodEnd) {
    year = Number(periodEnd.slice(0, 4));
  } else if (periodStart) {
    year = Number(periodStart.slice(0, 4));
  }

  return `${year}-${month}-${day}`;
}

export function formatClp(amount: number): string {
  const rounded = Math.round(amount);
  const sign = rounded < 0 ? '-' : '';
  const formatted = Math.abs(rounded)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${sign}$${formatted}`;
}

export function formatShortDate(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}
