import type { ParsedStatementResult } from '../types/finance';
import { parseExcelOrCsvStatement } from './excelParser';
import { parsePdfStatement } from './pdfParser';

export async function parseStatementFile(
  file: File
): Promise<ParsedStatementResult> {
  const lower = file.name.toLowerCase();
  if (lower.endsWith('.pdf')) {
    return parsePdfStatement(file);
  }
  if (
    lower.endsWith('.xlsx') ||
    lower.endsWith('.xls') ||
    lower.endsWith('.csv')
  ) {
    return parseExcelOrCsvStatement(file);
  }
  throw new Error(
    `Formato no soportado (${file.name}). Sube un archivo PDF, XLSX, XLS o CSV.`
  );
}
