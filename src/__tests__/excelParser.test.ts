import { describe, expect, it } from 'vitest';
import { parseSheetRows } from '../parsers/excelParser';

describe('excelParser generic & Banco de Chile sheet parsing', () => {
  it('skips bank preamble PII, detects columns, parses Chilean amounts & Excel serial dates', () => {
    const rows: unknown[][] = [
      ['Cartola Histórica Cuenta Vista'],
      ['Titular:', 'Persona Prueba', 'Cuenta:', '0000123456'],
      [],
      ['Fecha', 'Detalle Movimiento', 'Sucursal', 'Cargos', 'Abonos', 'Saldo'],
      ['01/11/2026', 'SALDO INICIAL', '', '', '', '100.000'],
      [46331, 'PAGO:JUMBO COSTANERA', 'SANTIAGO', '45.900', '', '54.100'], // Excel serial date 2026-11-05
      ['10-11-2026', 'PAGO:DE SUELDOS', 'CENTRAL', '', '1.200.000', '1.254.100'],
      ['15/11/2026', 'PAGO:SPOTIFY', 'INTERNET', '$ 4.950', '', '1.249.150'],
      ['30/11/2026', 'SALDO FINAL', '', '', '', '1.249.150'],
    ];

    const result = parseSheetRows(rows, 'cartola-vista.xlsx');
    expect(result.accountType).toBe('cuenta_vista');
    expect(result.transactions).toHaveLength(3);

    expect(result.transactions[0]).toMatchObject({
      date: '2026-11-05',
      rawDescription: 'PAGO:JUMBO COSTANERA',
      cargo: 45900,
      abono: 0,
    });
    expect(result.transactions[1]).toMatchObject({
      date: '2026-11-10',
      rawDescription: 'PAGO:DE SUELDOS',
      cargo: 0,
      abono: 1200000,
    });
    expect(result.transactions[2]).toMatchObject({
      date: '2026-11-15',
      rawDescription: 'PAGO:SPOTIFY',
      cargo: 4950,
      abono: 0,
    });

    const serialized = JSON.stringify(result);
    expect(serialized).not.toContain('Persona Prueba');
    expect(serialized).not.toContain('0000123456');
  });

  it('resolves DD/MM years accurately from Banco de Chile Fecha de Emisión and detects bank & Cuenta Corriente', () => {
    const rows: unknown[][] = [
      ['', 'Sr(a): ', 'Persona Ejemplo'],
      ['', 'Rut:', '11.111.111-1'],
      ['', 'Cuenta:', '00-000-00000-00'],
      ['', 'Detalle Cartola Histórica', '', 'Fecha de Emisión', ' 30/11/2026'],
      ['', 'Saldo Inicial', 'Saldo Disponible', 'Línea de Crédito'],
      ['', 124142, 163278, 500000],
      [
        '',
        'Fecha',
        'Descripción',
        'Canal o Sucursal',
        'Cargos (PESOS)',
        'Abonos (PESOS)',
        'Saldo (PESOS)',
      ],
      ['', '30/10', 'SALDO INICIAL', '', '', '', 124142],
      ['', '02/11', 'PAGO:COPEC *REPUBLIC', 'OF. CONCEP.PRAT', '1,400.00 ', '', ''],
      ['', '02/11', 'TRASPASO DE:EJEMPLO', 'INTERNET', '', '40,000.00 ', '162,742.00 '],
      ['', '26/11', 'COMISION ADMIN. MENSUAL PLAN CUENT', 'CENTRAL', 8246, '', 154496],
      ['', '30/11', 'SALDO FINAL', '', '', '', 154496],
      ['', '©2023 Banco de Chile. Todos los Derechos Reservados.'],
    ];

    const result = parseSheetRows(rows, 'cartola_30112026.xls');
    expect(result.bankName).toBe('Banco de Chile');
    expect(result.accountType).toBe('cuenta_corriente');
    expect(result.periodStart).toBe('2026-10-30');
    expect(result.periodEnd).toBe('2026-11-30');
    expect(result.transactions).toHaveLength(3);
    expect(result.transactions[0]).toMatchObject({
      date: '2026-11-02',
      cargo: 1400,
      abono: 0,
    });
    expect(result.transactions[1]).toMatchObject({
      date: '2026-11-02',
      cargo: 0,
      abono: 40000,
    });
    expect(result.transactions[2]).toMatchObject({
      date: '2026-11-26',
      cargo: 8246,
      abono: 0,
    });

    const serialized = JSON.stringify(result);
    expect(serialized).not.toContain('Persona Ejemplo');
    expect(serialized).not.toContain('11.111.111-1');
    expect(serialized).not.toContain('00-000-00000-00');
  });

  it('falls back to DDMMYYYY filename and handles Dec->Jan year rollover correctly', () => {
    const rows: unknown[][] = [
      ['Fecha', 'Descripción', 'Canal o Sucursal', 'Cargos (PESOS)', 'Abonos (PESOS)'],
      ['30/12', 'SALDO INICIAL', '', '', ''],
      ['31/12', 'PAGO:JUMBO', 'SANTIAGO', 25000, ''],
      ['04/01', 'PAGO:SPOTIFY', 'INTERNET', 5450, ''],
    ];

    const result = parseSheetRows(rows, 'cartola_30012026.xls');
    expect(result.periodEnd).toBe('2026-01-30');
    expect(result.transactions[0].date).toBe('2025-12-31');
    expect(result.transactions[1].date).toBe('2026-01-04');
  });
});
