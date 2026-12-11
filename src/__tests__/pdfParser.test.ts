import { describe, expect, it } from 'vitest';
import {
  groupItemsByY,
  parsePdfPagesItems,
  type PdfTextItem,
} from '../parsers/pdfParser';

function item(str: string, x: number, y: number, width = 40): PdfTextItem {
  return { str, x, y, width, height: 9 };
}

describe('pdfParser coordinate-based extraction', () => {
  it('groups items within ~3.5px vertical tolerance', () => {
    const rows = groupItemsByY([
      item('02/11', 25, 500),
      item('PAGO:SPOTIFY', 80, 501.8),
      item('4.950', 390, 499.2),
      item('03/11', 25, 486),
    ]);
    expect(rows).toHaveLength(2);
    expect(rows[0].items.map((i) => i.str)).toEqual([
      '02/11',
      'PAGO:SPOTIFY',
      '4.950',
    ]);
    expect(rows[1].items.map((i) => i.str)).toEqual(['03/11']);
  });

  it('extracts Cargos vs Abonos by X coordinate, handles multi-line details, ignores SALDO INICIAL/FINAL/footer and strips PII', () => {
    const page1: PdfTextItem[] = [
      // Sensitive PII header (must NEVER appear in parsed output)
      item('SR(A)(ES)', 25, 720, 45),
      item('Juan Perez Demo', 25, 708, 90),
      item('jperez@example.com', 25, 696, 95),
      item('N° DE CUENTA : 9988776655', 310, 660, 110),
      item('CUENTA CORRIENTE', 460, 740, 100),
      item('DESDE : 30/10/2026', 310, 636, 95),
      item('HASTA : 30/11/2026', 440, 636, 95),

      // Table headers (2-line Banco de Chile layout)
      item('FECHA', 22, 608, 32),
      item('DIA/MES', 20, 598, 38),
      item('DETALLE DE TRANSACCION', 85, 605, 130),
      item('SUCURSAL', 240, 605, 52),
      item('N° DOCTO', 300, 605, 48),
      item('MONTO CHEQUES', 360, 608, 70),
      item('O CARGOS', 370, 598, 50),
      item('MONTO DEPOSITOS', 445, 608, 75),
      item('O ABONOS', 458, 598, 50),
      item('SALDO', 535, 605, 35),

      // SALDO INICIAL -> must be ignored
      item('30/10', 22, 576, 25),
      item('SALDO INICIAL', 85, 576, 70),
      item('163.562', 535, 576, 35),

      // Cargo row (with slight y jitter)
      item('02/11', 22, 560, 25),
      item('PAGO:40585-SBX MALL PL', 85, 561.2, 115),
      item('OF. CONCEPCION', 240, 559.5, 70),
      item('6.500', 395, 560.1, 28),

      // Cargo row with number inside detail ("888") - must NOT confuse with amount
      item('04/11', 22, 545, 25),
      item('PAGO:VENDOMATICA 888', 85, 545, 110),
      item('OF. CONCEPCION', 240, 545, 70),
      item('1.400', 395, 545, 28),
      item('155.662', 535, 545, 38),

      // Abono row with multi-line detail continuation
      item('10/11', 22, 530, 25),
      item('ABONO SEGUN INSTRUC.', 85, 530, 110),
      item('CENTRAL', 240, 530, 42),
      item('1.760', 485, 530, 28),
      item('157.422', 535, 530, 38),
      item('0045306277', 85, 518, 52),
      item('POR ORDEN DE:', 85, 506, 65),
      item('DETALLE:LIDER CL COMPRA DIRECTA', 85, 494, 130),

      // SALDO FINAL -> must be ignored
      item('30/11', 22, 470, 25),
      item('SALDO FINAL', 85, 470, 65),
      item('157.422', 535, 470, 38),

      // Footer -> must be ignored
      item('RETENCION A 1 DIA', 85, 140, 90),
      item('ANTES DE VIAJAR AL EXTRANJERO', 180, 90, 150),
    ];

    const result = parsePdfPagesItems([page1]);
    expect(result.bankName).toBe('Banco de Chile');
    expect(result.accountType).toBe('cuenta_corriente');
    expect(result.periodStart).toBe('2026-10-30');
    expect(result.periodEnd).toBe('2026-11-30');
    expect(result.transactions).toHaveLength(3);

    expect(result.transactions[0]).toMatchObject({
      date: '2026-11-02',
      rawDescription: 'PAGO:40585-SBX MALL PL',
      branch: 'OF. CONCEPCION',
      cargo: 6500,
      abono: 0,
    });

    expect(result.transactions[1]).toMatchObject({
      date: '2026-11-04',
      rawDescription: 'PAGO:VENDOMATICA 888',
      cargo: 1400,
      abono: 0,
      balance: 155662,
    });

    expect(result.transactions[2]).toMatchObject({
      date: '2026-11-10',
      rawDescription: 'ABONO SEGUN INSTRUC. DETALLE:LIDER CL COMPRA DIRECTA',
      cargo: 0,
      abono: 1760,
    });

    // Verify zero PII leaked into parsed result
    const serialized = JSON.stringify(result);
    expect(serialized).not.toContain('Juan Perez Demo');
    expect(serialized).not.toContain('jperez@example.com');
    expect(serialized).not.toContain('9988776655');
  });

  it('captures left-aligned detail text even when "DETALLE DE TRANSACCION" header is centered far right', () => {
    const page: PdfTextItem[] = [
      item('DESDE : 30/10/2026', 310, 636, 95),
      item('HASTA : 30/11/2026', 440, 636, 95),
      // Centered header layout matching real Banco de Chile PDF
      item('FECHA', 22, 608, 30),
      item('DIA/MES', 20, 598, 34),
      item('DETALLE DE TRANSACCION', 125, 605, 110),
      item('SUCURSAL', 248, 605, 45),
      item('N° DOCTO', 305, 605, 42),
      item('MONTO CHEQUES', 360, 608, 70),
      item('O CARGOS', 370, 598, 50),
      item('MONTO DEPOSITOS', 445, 608, 75),
      item('O ABONOS', 458, 598, 50),
      item('SALDO', 535, 605, 35),

      // Left-aligned description starting at x=60 (well left of header x=125!)
      item('02/11', 22, 560, 24),
      item('INTERESES LINEA DE CREDITO', 60, 560, 120),
      item('OF. CONCEPCION', 225, 560, 65),
      item('353', 405, 560, 18),

      item('27/11', 22, 545, 24),
      item('PAGO:DE SUELDOS 0760189928', 60, 545, 130),
      item('CENTRAL', 225, 545, 40),
      item('859.231', 475, 545, 35),
    ];

    const res = parsePdfPagesItems([page]);
    expect(res.transactions).toHaveLength(2);
    expect(res.transactions[0]).toMatchObject({
      date: '2026-11-02',
      rawDescription: 'INTERESES LINEA DE CREDITO',
      branch: 'OF. CONCEPCION',
      cargo: 353,
      abono: 0,
    });
    expect(res.transactions[1]).toMatchObject({
      date: '2026-11-27',
      rawDescription: 'PAGO:DE SUELDOS 0760189928',
      branch: 'CENTRAL',
      cargo: 0,
      abono: 859231,
    });
  });
});
