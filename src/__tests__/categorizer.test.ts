import { describe, expect, it } from 'vitest';
import {
  categorizeTransaction,
  cleanMerchantName,
} from '../engine/categorizer';
import type { StoredRawTransaction } from '../types/finance';

function makeTx(
  overrides: Partial<StoredRawTransaction>
): StoredRawTransaction {
  return {
    id: 'tx-1',
    statementId: 'stmt-1',
    date: '2026-11-10',
    rawDescription: 'PAGO:TEST',
    cargo: 0,
    abono: 0,
    ...overrides,
  };
}

describe('cleanMerchantName', () => {
  it('cleans SBX numeric prefix and normalizes to Starbucks', () => {
    expect(cleanMerchantName('PAGO:40585-SBX MALL PL').merchant).toBe(
      'Starbucks'
    );
    expect(cleanMerchantName('PAGO:40693 - SBX PDV C').merchant).toBe(
      'Starbucks'
    );
  });

  it('cleans MercadoPago / MP prefixes and branch suffixes', () => {
    expect(cleanMerchantName('PAGO:MP *MERCADOLIBRE').merchant).toBe(
      'MercadoLibre'
    );
    expect(cleanMerchantName('PAGO:MP *MELIMAS').merchant).toBe('Meli+');
    expect(
      cleanMerchantName('PAGO:MERPAGO*BASAJAUNS OF. CONCEPCION').merchant
    ).toBe('Basajauns');
  });

  it('normalizes Vendomatica, Ahumada, Copec and MetLife', () => {
    expect(cleanMerchantName('PAGO:VENDOMATICA 888').merchant).toBe(
      'Vendomatica'
    );
    expect(cleanMerchantName('PAGO:VENDOMATICA S.A.').merchant).toBe(
      'Vendomatica'
    );
    expect(cleanMerchantName('PAGO:AHUM L280 MICHIMA').merchant).toBe(
      'Farmacias Ahumada'
    );
    expect(cleanMerchantName('PAGO:COPEC *COPEC SAN').merchant).toBe('Copec');
    expect(
      cleanMerchantName('PAC METLIFE CHILE SEGUROS DE VIDA').merchant
    ).toBe('MetLife Seguros');
  });

  it('distinguishes internal account transfers from third-party transfers', () => {
    const internal = cleanMerchantName('TRASPASO A CUENTA:001438425307');
    expect(internal.isInternalTransfer).toBe(true);
    expect(internal.recipient).toBeUndefined();
    expect(internal.merchant).not.toContain('001438425307');

    const thirdParty = cleanMerchantName('TRASPASO A:Pedro Morales');
    expect(thirdParty.isInternalTransfer).toBe(false);
    expect(thirdParty.recipient).toBe('Pedro Morales');
  });
});

describe('categorizeTransaction', () => {
  it('classifies key Chilean categories accurately', () => {
    expect(
      categorizeTransaction(
        makeTx({ rawDescription: 'PAGO:EDIPRO GASTOS COMUNES', cargo: 85000 })
      ).category
    ).toBe('cuentas_hogar');

    expect(
      categorizeTransaction(
        makeTx({ rawDescription: 'PAGO:SERVIPAG CUENTA LUZ', cargo: 32000 })
      ).category
    ).toBe('cuentas_hogar');

    expect(
      categorizeTransaction(
        makeTx({ rawDescription: 'PAGO:SENCILLITO AGUA', cargo: 18500 })
      ).category
    ).toBe('cuentas_hogar');

    expect(
      categorizeTransaction(
        makeTx({ rawDescription: 'PAGO:UNIRED GASTOS COMUNES', cargo: 90000 })
      ).category
    ).toBe('cuentas_hogar');

    expect(
      categorizeTransaction(
        makeTx({ rawDescription: 'PAC ENTEL PCS', cargo: 21990 })
      ).category
    ).toBe('telefono_internet');

    expect(
      categorizeTransaction(
        makeTx({ rawDescription: 'PAGO:LIDER.CL COMPRA D', cargo: 53480 })
      ).category
    ).toBe('supermercado');

    expect(
      categorizeTransaction(
        makeTx({ rawDescription: 'PAGO:40585-SBX MALL PL', cargo: 6500 })
      ).category
    ).toBe('cafe_snacks');

    expect(
      categorizeTransaction(
        makeTx({ rawDescription: 'PAGO:VENDOMATICA 888', cargo: 1400 })
      ).category
    ).toBe('gastos_hormiga');

    expect(
      categorizeTransaction(
        makeTx({ rawDescription: 'PAGO:NIU SUSHI SAN PED', cargo: 23500 })
      ).category
    ).toBe('restaurantes_delivery');

    expect(
      categorizeTransaction(
        makeTx({ rawDescription: 'PAGO:COPEC *COPEC SAN', cargo: 34003 })
      ).category
    ).toBe('transporte_combustible');

    expect(
      categorizeTransaction(
        makeTx({ rawDescription: 'PAGO:AHUM L280 MICHIMA', cargo: 30358 })
      ).category
    ).toBe('salud_seguros');

    expect(
      categorizeTransaction(
        makeTx({ rawDescription: 'PAGO:MP *MERCADOLIBRE', cargo: 35990 })
      ).category
    ).toBe('compras_retail');

    expect(
      categorizeTransaction(
        makeTx({ rawDescription: 'PAGO:SPOTIFY', cargo: 4950 })
      ).category
    ).toBe('ocio_suscripciones');

    expect(
      categorizeTransaction(
        makeTx({ rawDescription: 'INTERESES LINEA DE CREDITO', cargo: 353 })
      ).category
    ).toBe('costos_financieros');

    expect(
      categorizeTransaction(
        makeTx({ rawDescription: 'TRASPASO A:Pedro Morales', cargo: 18000 })
      ).category
    ).toBe('transferencias_terceros');
  });

  it('marks internal transfers and line-of-credit movements as movimientos_internos', () => {
    expect(
      categorizeTransaction(
        makeTx({ rawDescription: 'TRASPASO A CUENTA:001438425307', cargo: 100000 })
      ).category
    ).toBe('movimientos_internos');

    expect(
      categorizeTransaction(
        makeTx({
          rawDescription: 'TRANSFERENCIA DESDE LINEA DE CREDI',
          abono: 100235,
        })
      ).category
    ).toBe('movimientos_internos');

    expect(
      categorizeTransaction(
        makeTx({
          rawDescription: 'PAGO LINEA DE CRED:012256106800',
          cargo: 104498,
        })
      ).category
    ).toBe('movimientos_internos');
  });

  it('auto-classifies uncategorized cargos <= $3.000 as gastos_hormiga', () => {
    const tx = categorizeTransaction(
      makeTx({ rawDescription: 'PAGO:BASAJAUNS LOCAL', cargo: 2295 })
    );
    expect(tx.category).toBe('gastos_hormiga');

    const biggerTx = categorizeTransaction(
      makeTx({ rawDescription: 'PAGO:BASAJAUNS LOCAL', cargo: 5400 })
    );
    expect(biggerTx.category).toBe('otros');
  });

  it('prioritizes manualOverrides > userRules > built-in rules', () => {
    const raw = makeTx({
      id: 'tx-99',
      rawDescription: 'PAGO:MERPAGO*ECMINGENI',
      cargo: 1650,
    });
    const cleaned = cleanMerchantName(raw.rawDescription);

    const withUserRule = categorizeTransaction(
      raw,
      { [cleaned.normalizedMerchant]: 'compras_retail' },
      {}
    );
    expect(withUserRule.category).toBe('compras_retail');
    expect(withUserRule.categorySource).toBe('user_rule');

    const withOverride = categorizeTransaction(
      raw,
      { [cleaned.normalizedMerchant]: 'compras_retail' },
      { 'tx-99': 'cafe_snacks' }
    );
    expect(withOverride.category).toBe('cafe_snacks');
    expect(withOverride.categorySource).toBe('manual_override');
  });
});
