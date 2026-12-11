import type { StatementSource, StoredRawTransaction } from '../types/finance';

interface RawEntry {
  date: string;
  rawDescription: string;
  branch?: string;
  cargo: number;
  abono: number;
}

export function buildSampleDataset(): {
  statements: StatementSource[];
  rawTransactions: StoredRawTransaction[];
} {
  const now = new Date().toISOString();

  // --- SEPTIEMBRE 2026 (Cuenta Corriente + Tarjeta) ---
  const sepCcId = 'sample-cc-2026-09';
  const sepCcRaw: RawEntry[] = [
    { date: '2026-09-02', rawDescription: 'PAC METLIFE CHILE SEGUROS DE VIDA', branch: 'CENTRAL', cargo: 34900, abono: 0 },
    { date: '2026-09-03', rawDescription: 'PAGO:SERVIPAG GASTOS COMUNES', branch: 'INTERNET', cargo: 89500, abono: 0 },
    { date: '2026-09-03', rawDescription: 'PAGO:SENCILLITO ENEL', branch: 'INTERNET', cargo: 36800, abono: 0 },
    { date: '2026-09-03', rawDescription: 'PAGO:UNIRED AGUAS ANDINAS', branch: 'INTERNET', cargo: 17900, abono: 0 },
    { date: '2026-09-04', rawDescription: 'PAC ENTEL PCS', branch: 'CENTRAL', cargo: 24990, abono: 0 },
    { date: '2026-09-04', rawDescription: 'PAGO:MUNDO PACIFICO INTERNET', branch: 'INTERNET', cargo: 21990, abono: 0 },
    { date: '2026-09-05', rawDescription: 'PAGO:JUMBO COSTANERA', branch: 'OF. SANTIAGO', cargo: 86400, abono: 0 },
    { date: '2026-09-06', rawDescription: 'PAGO:COPEC *LAS CONDES', branch: 'OF. SANTIAGO', cargo: 42300, abono: 0 },
    { date: '2026-09-07', rawDescription: 'PAGO:VENDOMATICA 888', branch: 'OF. SANTIAGO', cargo: 1400, abono: 0 },
    { date: '2026-09-08', rawDescription: 'PAGO:40585-SBX MALL PL', branch: 'OF. SANTIAGO', cargo: 5900, abono: 0 },
    { date: '2026-09-09', rawDescription: 'TRASPASO A:Matias Rojas', branch: 'INTERNET', cargo: 45000, abono: 0 },
    { date: '2026-09-10', rawDescription: 'PAGO:SPOTIFY', branch: 'OF. SANTIAGO', cargo: 5450, abono: 0 },
    { date: '2026-09-11', rawDescription: 'PAGO:LIDER.CL COMPRA D', branch: 'OF. SANTIAGO', cargo: 64200, abono: 0 },
    { date: '2026-09-12', rawDescription: 'PAGO:VENDOMATICA 888', branch: 'OF. SANTIAGO', cargo: 1400, abono: 0 },
    { date: '2026-09-14', rawDescription: 'PAGO:OXXO PROVIDENCIA', branch: 'OF. SANTIAGO', cargo: 2600, abono: 0 },
    { date: '2026-09-15', rawDescription: 'TRASPASO A CUENTA:009911223344', branch: 'INTERNET', cargo: 150000, abono: 0 },
    { date: '2026-09-16', rawDescription: 'PAGO:NIU SUSHI PROVIDENCIA', branch: 'OF. SANTIAGO', cargo: 31500, abono: 0 },
    { date: '2026-09-17', rawDescription: 'PAGO:SANTA ISABEL APOQUINDO', branch: 'OF. SANTIAGO', cargo: 48900, abono: 0 },
    { date: '2026-09-18', rawDescription: 'PAGO:COPEC *SAN BERNARDO', branch: 'OF. SANTIAGO', cargo: 46500, abono: 0 },
    { date: '2026-09-19', rawDescription: 'PAGO:VENDOMATICA S.A.', branch: 'OF. SANTIAGO', cargo: 1400, abono: 0 },
    { date: '2026-09-21', rawDescription: 'PAGO:AHUM L280 PROVIDENCIA', branch: 'OF. SANTIAGO', cargo: 21400, abono: 0 },
    { date: '2026-09-22', rawDescription: 'TRASPASO A:Camila Soto', branch: 'INTERNET', cargo: 32000, abono: 0 },
    { date: '2026-09-23', rawDescription: 'PAGO:Disney Plus', branch: 'OF. SANTIAGO', cargo: 8663, abono: 0 },
    { date: '2026-09-23', rawDescription: 'CARGO SEGURO APOYO INTEGRAL', branch: 'CENTRAL', cargo: 2897, abono: 0 },
    { date: '2026-09-24', rawDescription: 'PAGO:MP *MERCADOLIBRE', branch: 'OF. SANTIAGO', cargo: 69990, abono: 0 },
    { date: '2026-09-25', rawDescription: 'PAGO:MP *MELIMAS', branch: 'OF. SANTIAGO', cargo: 2990, abono: 0 },
    { date: '2026-09-25', rawDescription: 'TRASPASO DE:CONSULTORA ANDINA SPA', branch: 'INTERNET', cargo: 0, abono: 280000 },
    { date: '2026-09-27', rawDescription: 'PAGO:DE SUELDOS 0760180001', branch: 'CENTRAL', cargo: 0, abono: 1450000 },
    { date: '2026-09-28', rawDescription: 'PAGO:TAG COSTANERA NORTE', branch: 'INTERNET', cargo: 22100, abono: 0 },
    { date: '2026-09-29', rawDescription: 'PAGO:VENDOMATICA 888', branch: 'OF. SANTIAGO', cargo: 1400, abono: 0 },
    { date: '2026-09-30', rawDescription: 'INTERESES LINEA DE CREDITO', branch: 'OF. SANTIAGO', cargo: 890, abono: 0 },
  ];

  // --- OCTUBRE 2026 (Cuenta Corriente + Tarjeta) ---
  const octCcId = 'sample-cc-2026-10';
  const octCcRaw: RawEntry[] = [
    { date: '2026-10-02', rawDescription: 'INTERESES LINEA DE CREDITO', branch: 'OF. SANTIAGO', cargo: 720, abono: 0 },
    { date: '2026-10-02', rawDescription: 'PAC METLIFE CHILE SEGUROS DE VIDA', branch: 'CENTRAL', cargo: 34900, abono: 0 },
    { date: '2026-10-03', rawDescription: 'PAGO:EDIPRO GASTOS COMUNES', branch: 'INTERNET', cargo: 91200, abono: 0 },
    { date: '2026-10-03', rawDescription: 'PAGO:SERVIPAG ENEL', branch: 'INTERNET', cargo: 34100, abono: 0 },
    { date: '2026-10-03', rawDescription: 'PAGO:UNIRED AGUAS ANDINAS', branch: 'INTERNET', cargo: 18200, abono: 0 },
    { date: '2026-10-04', rawDescription: 'PAC ENTEL PCS', branch: 'CENTRAL', cargo: 24990, abono: 0 },
    { date: '2026-10-04', rawDescription: 'PAGO:MUNDO PACIFICO INTERNET', branch: 'INTERNET', cargo: 21990, abono: 0 },
    { date: '2026-10-05', rawDescription: 'PAGO:VENDOMATICA 888', branch: 'OF. SANTIAGO', cargo: 1400, abono: 0 },
    { date: '2026-10-06', rawDescription: 'PAGO:JUMBO COSTANERA', branch: 'OF. SANTIAGO', cargo: 81500, abono: 0 },
    { date: '2026-10-07', rawDescription: 'PAGO:40585-SBX MALL PL', branch: 'OF. SANTIAGO', cargo: 6200, abono: 0 },
    { date: '2026-10-08', rawDescription: 'PAGO:COPEC *REPUBLIC', branch: 'OF. SANTIAGO', cargo: 43800, abono: 0 },
    { date: '2026-10-09', rawDescription: 'TRASPASO A:Matias Rojas', branch: 'INTERNET', cargo: 55000, abono: 0 },
    { date: '2026-10-09', rawDescription: 'TRASPASO A:Camila Soto', branch: 'INTERNET', cargo: 19500, abono: 0 },
    { date: '2026-10-10', rawDescription: 'PAGO:SPOTIFY', branch: 'OF. SANTIAGO', cargo: 5450, abono: 0 },
    { date: '2026-10-11', rawDescription: 'PAGO:VENDOMATICA 888', branch: 'OF. SANTIAGO', cargo: 1400, abono: 0 },
    { date: '2026-10-12', rawDescription: 'PAGO:LIDER.CL COMPRA D', branch: 'OF. SANTIAGO', cargo: 69800, abono: 0 },
    { date: '2026-10-13', rawDescription: 'PAGO:VENDOMATICA S.A.', branch: 'OF. SANTIAGO', cargo: 1400, abono: 0 },
    { date: '2026-10-14', rawDescription: 'PAGO:OK MARKET ALAMEDA', branch: 'OF. SANTIAGO', cargo: 2750, abono: 0 },
    { date: '2026-10-15', rawDescription: 'PAGO:MP *MERCADOLIBRE', branch: 'OF. SANTIAGO', cargo: 58900, abono: 0 },
    { date: '2026-10-16', rawDescription: 'PAGO:PRONTO COPEC', branch: 'OF. SANTIAGO', cargo: 2800, abono: 0 },
    { date: '2026-10-17', rawDescription: 'PAGO:COPEC *LAS CONDES', branch: 'OF. SANTIAGO', cargo: 39400, abono: 0 },
    { date: '2026-10-18', rawDescription: 'PAGO:NIU SUSHI PROVIDENCIA', branch: 'OF. SANTIAGO', cargo: 29400, abono: 0 },
    { date: '2026-10-19', rawDescription: 'PAGO:VENDOMATICA 888', branch: 'OF. SANTIAGO', cargo: 1400, abono: 0 },
    { date: '2026-10-20', rawDescription: 'PAGO:CLINICA REDSALUD', branch: 'OF. SANTIAGO', cargo: 48500, abono: 0 },
    { date: '2026-10-21', rawDescription: 'PAGO:CRUZ VERDE L112', branch: 'OF. SANTIAGO', cargo: 24900, abono: 0 },
    { date: '2026-10-22', rawDescription: 'TRASPASO A:Diego Paredes', branch: 'INTERNET', cargo: 24000, abono: 0 },
    { date: '2026-10-23', rawDescription: 'PAGO:Disney Plus', branch: 'OF. SANTIAGO', cargo: 8663, abono: 0 },
    { date: '2026-10-23', rawDescription: 'CARGO SEGURO APOYO INTEGRAL', branch: 'CENTRAL', cargo: 2897, abono: 0 },
    { date: '2026-10-24', rawDescription: 'PAGO:VENDOMATICA 888', branch: 'OF. SANTIAGO', cargo: 1400, abono: 0 },
    { date: '2026-10-25', rawDescription: 'PAGO:MP *MELIMAS', branch: 'OF. SANTIAGO', cargo: 2990, abono: 0 },
    { date: '2026-10-25', rawDescription: 'TRASPASO DE:CONSULTORA ANDINA SPA', branch: 'INTERNET', cargo: 0, abono: 310000 },
    { date: '2026-10-26', rawDescription: 'PAGO:FALABELLA PARQUE ARAUCO', branch: 'OF. SANTIAGO', cargo: 89990, abono: 0 },
    { date: '2026-10-27', rawDescription: 'PAGO:DE SUELDOS 0760180001', branch: 'CENTRAL', cargo: 0, abono: 1480000 },
    { date: '2026-10-28', rawDescription: 'PAGO:TAG COSTANERA NORTE', branch: 'INTERNET', cargo: 21500, abono: 0 },
    { date: '2026-10-29', rawDescription: 'PAGO:SANTA ISABEL APOQUINDO', branch: 'OF. SANTIAGO', cargo: 39600, abono: 0 },
    { date: '2026-10-30', rawDescription: 'COMISION COMPRAS EN EL EXTERIOR', branch: 'CENTRAL', cargo: 640, abono: 0 },
    { date: '2026-10-30', rawDescription: 'TRASPASO A CUENTA:009911223344', branch: 'INTERNET', cargo: 110000, abono: 0 },
  ];

  const octTcId = 'sample-tc-2026-10';
  const octTcRaw: RawEntry[] = [
    { date: '2026-10-05', rawDescription: 'COMPRA NETFLIX.COM', cargo: 11790, abono: 0 },
    { date: '2026-10-10', rawDescription: 'PEDIDOSYA*SUSHI HOUSE', cargo: 22900, abono: 0 },
    { date: '2026-10-15', rawDescription: 'UBER EATS CHILE', cargo: 19800, abono: 0 },
    { date: '2026-10-19', rawDescription: 'ZARA COSTANERA CENTER', cargo: 45990, abono: 0 },
    { date: '2026-10-24', rawDescription: 'UBER TRIP SANTIAGO', cargo: 8900, abono: 0 },
    { date: '2026-10-28', rawDescription: 'PAGO TARJETA DE CREDITO', cargo: 0, abono: 109380 },
  ];

  // --- NOVIEMBRE 2026 (Cuenta Corriente + Tarjeta) ---
  const novCcId = 'sample-cc-2026-11';
  const novCcRaw: RawEntry[] = [
    { date: '2026-11-02', rawDescription: 'INTERESES LINEA DE CREDITO', branch: 'OF. SANTIAGO', cargo: 640, abono: 0 },
    { date: '2026-11-02', rawDescription: 'IMPUESTO LINEA DE CREDITO', branch: 'OF. SANTIAGO', cargo: 110, abono: 0 },
    { date: '2026-11-02', rawDescription: 'PAGO:40585-SBX MALL PL', branch: 'OF. SANTIAGO', cargo: 6500, abono: 0 },
    { date: '2026-11-02', rawDescription: 'PAC METLIFE CHILE SEGUROS DE VIDA', branch: 'CENTRAL', cargo: 34900, abono: 0 },
    { date: '2026-11-02', rawDescription: 'PAGO:REPUBLIC PARKING', branch: 'OF. SANTIAGO', cargo: 2400, abono: 0 },
    { date: '2026-11-02', rawDescription: 'PAGO:COPEC *REPUBLIC', branch: 'OF. SANTIAGO', cargo: 38500, abono: 0 },
    { date: '2026-11-03', rawDescription: 'PAGO:EDIPRO GASTOS COMUNES', branch: 'INTERNET', cargo: 92400, abono: 0 },
    { date: '2026-11-03', rawDescription: 'PAGO:SERVIPAG ENEL DISTRIBUCION', branch: 'CENTRAL', cargo: 31200, abono: 0 },
    { date: '2026-11-03', rawDescription: 'PAGO:SENCILLITO AGUAS ANDINAS', branch: 'CENTRAL', cargo: 18600, abono: 0 },
    { date: '2026-11-04', rawDescription: 'PAC ENTEL PCS', branch: 'CENTRAL', cargo: 24990, abono: 0 },
    { date: '2026-11-04', rawDescription: 'PAGO:MUNDO PACIFICO INTERNET', branch: 'INTERNET', cargo: 21990, abono: 0 },
    { date: '2026-11-04', rawDescription: 'PAGO:VENDOMATICA 888', branch: 'OF. SANTIAGO', cargo: 1400, abono: 0 },
    { date: '2026-11-05', rawDescription: 'PAGO:VENDOMATICA 888', branch: 'OF. SANTIAGO', cargo: 1400, abono: 0 },
    { date: '2026-11-05', rawDescription: 'TRASPASO A:Matias Rojas', branch: 'INTERNET', cargo: 22000, abono: 0 },
    { date: '2026-11-05', rawDescription: 'TRASPASO A:Camila Soto', branch: 'INTERNET', cargo: 12500, abono: 0 },
    { date: '2026-11-06', rawDescription: 'PAGO:MP *MERCADOLIBRE', branch: 'OF. SANTIAGO', cargo: 42990, abono: 0 },
    { date: '2026-11-06', rawDescription: 'PAGO:OXXO PROVIDENCIA', branch: 'OF. SANTIAGO', cargo: 2450, abono: 0 },
    { date: '2026-11-07', rawDescription: 'PAGO:JUMBO COSTANERA', branch: 'OF. SANTIAGO', cargo: 78450, abono: 0 },
    { date: '2026-11-07', rawDescription: 'PAGO:NIU SUSHI PROVIDENCIA', branch: 'OF. SANTIAGO', cargo: 26800, abono: 0 },
    { date: '2026-11-09', rawDescription: 'PAGO:LIDER.CL COMPRA D', branch: 'OF. SANTIAGO', cargo: 56300, abono: 0 },
    { date: '2026-11-09', rawDescription: 'TRASPASO DE CUENTA:009911223344', branch: 'INTERNET', cargo: 0, abono: 150000 },
    { date: '2026-11-10', rawDescription: 'PAGO:SPOTIFY', branch: 'OF. SANTIAGO', cargo: 5450, abono: 0 },
    { date: '2026-11-10', rawDescription: 'PAGO:COPEC *SAN BERNARDO', branch: 'OF. SANTIAGO', cargo: 41200, abono: 0 },
    { date: '2026-11-10', rawDescription: 'ABONO SEGUN INSTRUC. DETALLE:LIDER CL COMPRA DIRECTA', branch: 'CENTRAL', cargo: 0, abono: 2890 },
    { date: '2026-11-11', rawDescription: 'PAGO:VENDOMATICA S.A.', branch: 'OF. SANTIAGO', cargo: 1400, abono: 0 },
    { date: '2026-11-11', rawDescription: 'PAGO:MERPAGO*CAFETERIA CENTRAL', branch: 'OF. SANTIAGO', cargo: 4900, abono: 0 },
    { date: '2026-11-12', rawDescription: 'PAGO:VENDOMATICA 888', branch: 'OF. SANTIAGO', cargo: 1400, abono: 0 },
    { date: '2026-11-12', rawDescription: 'PAGO:OK MARKET ALAMEDA', branch: 'OF. SANTIAGO', cargo: 2850, abono: 0 },
    { date: '2026-11-13', rawDescription: 'PAGO:VENDOMATICA 888', branch: 'OF. SANTIAGO', cargo: 1400, abono: 0 },
    { date: '2026-11-13', rawDescription: 'TRASPASO A CUENTA:009911223344', branch: 'INTERNET', cargo: 120000, abono: 0 },
    { date: '2026-11-13', rawDescription: 'TRANSFERENCIA DESDE LINEA DE CREDI', branch: 'OF. SANTIAGO', cargo: 0, abono: 85000 },
    { date: '2026-11-14', rawDescription: 'PAGO:SANTA ISABEL APOQUINDO', branch: 'OF. SANTIAGO', cargo: 34200, abono: 0 },
    { date: '2026-11-14', rawDescription: 'PAGO:PRONTO COPEC', branch: 'OF. SANTIAGO', cargo: 2900, abono: 0 },
    { date: '2026-11-16', rawDescription: 'COMISION COMPRAS EN EL EXTERIOR', branch: 'CENTRAL', cargo: 590, abono: 0 },
    { date: '2026-11-16', rawDescription: 'PAGO LINEA DE CRED:019988776600', branch: 'INTERNET', cargo: 85640, abono: 0 },
    { date: '2026-11-16', rawDescription: 'PAGO:40566-SBX ALAMEDA', branch: 'OF. SANTIAGO', cargo: 4850, abono: 0 },
    { date: '2026-11-17', rawDescription: 'PAGO:VENDOMATICA 888', branch: 'OF. SANTIAGO', cargo: 1400, abono: 0 },
    { date: '2026-11-17', rawDescription: 'TRASPASO A:Camila Soto', branch: 'INTERNET', cargo: 8900, abono: 0 },
    { date: '2026-11-18', rawDescription: 'PAGO:VENDOMATICA 888', branch: 'OF. SANTIAGO', cargo: 1300, abono: 0 },
    { date: '2026-11-18', rawDescription: 'TRASPASO A:Matias Rojas', branch: 'INTERNET', cargo: 68000, abono: 0 },
    { date: '2026-11-18', rawDescription: 'TRASPASO A:Diego Paredes', branch: 'INTERNET', cargo: 15000, abono: 0 },
    { date: '2026-11-19', rawDescription: 'PAGO:AHUM L280 PROVIDENCIA', branch: 'OF. SANTIAGO', cargo: 28450, abono: 0 },
    { date: '2026-11-20', rawDescription: 'PAGO:VENDOMATICA 888', branch: 'OF. SANTIAGO', cargo: 1400, abono: 0 },
    { date: '2026-11-20', rawDescription: 'PAGO:CRUZ VERDE L112', branch: 'OF. SANTIAGO', cargo: 16200, abono: 0 },
    { date: '2026-11-21', rawDescription: 'PAGO:CLINICA REDSALUD', branch: 'OF. SANTIAGO', cargo: 39800, abono: 0 },
    { date: '2026-11-23', rawDescription: 'PAGO:Disney Plus', branch: 'OF. SANTIAGO', cargo: 8663, abono: 0 },
    { date: '2026-11-23', rawDescription: 'CARGO SEGURO APOYO INTEGRAL', branch: 'CENTRAL', cargo: 2897, abono: 0 },
    { date: '2026-11-23', rawDescription: 'PAGO:VENDOMATICA S.A.', branch: 'OF. SANTIAGO', cargo: 1400, abono: 0 },
    { date: '2026-11-24', rawDescription: 'PAGO:VENDOMATICA 888', branch: 'OF. SANTIAGO', cargo: 1400, abono: 0 },
    { date: '2026-11-25', rawDescription: 'PAGO:MP *MELIMAS', branch: 'OF. SANTIAGO', cargo: 2990, abono: 0 },
    { date: '2026-11-25', rawDescription: 'TRASPASO DE:CONSULTORA ANDINA SPA', branch: 'INTERNET', cargo: 0, abono: 340000 },
    { date: '2026-11-26', rawDescription: 'TRASPASO A:Diego Paredes', branch: 'INTERNET', cargo: 14500, abono: 0 },
    { date: '2026-11-26', rawDescription: 'TRASPASO A:Javiera Fuentes', branch: 'INTERNET', cargo: 9500, abono: 0 },
    { date: '2026-11-27', rawDescription: 'PAGO:40693 - SBX PDV C', branch: 'OF. SANTIAGO', cargo: 4650, abono: 0 },
    { date: '2026-11-27', rawDescription: 'PAGO:DE SUELDOS 0760180001', branch: 'CENTRAL', cargo: 0, abono: 1480000 },
    { date: '2026-11-28', rawDescription: 'PAGO:TAG COSTANERA NORTE', branch: 'INTERNET', cargo: 19400, abono: 0 },
    { date: '2026-11-29', rawDescription: 'PAGO:FALABELLA PARQUE ARAUCO', branch: 'OF. SANTIAGO', cargo: 54990, abono: 0 },
    { date: '2026-11-30', rawDescription: 'PAGO:COPEC *LAS CONDES', branch: 'OF. SANTIAGO', cargo: 44500, abono: 0 },
    { date: '2026-11-30', rawDescription: 'TRASPASO A:Matias Rojas', branch: 'INTERNET', cargo: 35000, abono: 0 },
    { date: '2026-11-30', rawDescription: 'TRASPASO A:Camila Soto', branch: 'INTERNET', cargo: 6500, abono: 0 },
  ];

  const novTcId = 'sample-tc-2026-11';
  const novTcRaw: RawEntry[] = [
    { date: '2026-11-05', rawDescription: 'COMPRA NETFLIX.COM', cargo: 11790, abono: 0 },
    { date: '2026-11-07', rawDescription: 'UBER EATS CHILE', cargo: 18400, abono: 0 },
    { date: '2026-11-08', rawDescription: 'PEDIDOSYA*BURGER HOUSE', cargo: 16900, abono: 0 },
    { date: '2026-11-12', rawDescription: 'ZARA COSTANERA CENTER', cargo: 38990, abono: 0 },
    { date: '2026-11-14', rawDescription: 'UBER TRIP SANTIAGO', cargo: 6400, abono: 0 },
    { date: '2026-11-15', rawDescription: 'JUAN VALDEZ CAFE', cargo: 5200, abono: 0 },
    { date: '2026-11-21', rawDescription: 'CINEMARK ALTO LAS CONDES', cargo: 14800, abono: 0 },
    { date: '2026-11-22', rawDescription: 'PEDIDOSYA*PIZZA NAPOLI', cargo: 21500, abono: 0 },
    { date: '2026-11-24', rawDescription: 'KIOSKO ESTACION METRO', cargo: 1850, abono: 0 },
    { date: '2026-11-28', rawDescription: 'PAGO TARJETA DE CREDITO', cargo: 0, abono: 135830 },
  ];

  const statements: StatementSource[] = [
    {
      id: novCcId,
      label: 'Cuenta Corriente · Nov 26',
      accountType: 'cuenta_corriente',
      bankName: 'Banco de Chile',
      fileName: 'cartola-cc-2026-11.pdf',
      periodStart: '2026-11-01',
      periodEnd: '2026-11-30',
      uploadedAt: now,
      transactionCount: novCcRaw.length,
      isSample: true,
    },
    {
      id: novTcId,
      label: 'Tarjeta de Crédito · Nov 26',
      accountType: 'tarjeta_credito',
      bankName: 'Banco de Chile',
      fileName: 'cartola-tc-2026-11.xlsx',
      periodStart: '2026-11-01',
      periodEnd: '2026-11-30',
      uploadedAt: now,
      transactionCount: novTcRaw.length,
      isSample: true,
    },
    {
      id: octCcId,
      label: 'Cuenta Corriente · Oct 26',
      accountType: 'cuenta_corriente',
      bankName: 'Banco de Chile',
      fileName: 'cartola-cc-2026-10.pdf',
      periodStart: '2026-10-01',
      periodEnd: '2026-10-31',
      uploadedAt: now,
      transactionCount: octCcRaw.length,
      isSample: true,
    },
    {
      id: octTcId,
      label: 'Tarjeta de Crédito · Oct 26',
      accountType: 'tarjeta_credito',
      bankName: 'Banco de Chile',
      fileName: 'cartola-tc-2026-10.xlsx',
      periodStart: '2026-10-01',
      periodEnd: '2026-10-31',
      uploadedAt: now,
      transactionCount: octTcRaw.length,
      isSample: true,
    },
    {
      id: sepCcId,
      label: 'Cuenta Corriente · Sep 26',
      accountType: 'cuenta_corriente',
      bankName: 'Banco de Chile',
      fileName: 'cartola-cc-2026-09.pdf',
      periodStart: '2026-09-01',
      periodEnd: '2026-09-30',
      uploadedAt: now,
      transactionCount: sepCcRaw.length,
      isSample: true,
    },
  ];

  const mapBatch = (stmtId: string, entries: RawEntry[]): StoredRawTransaction[] =>
    entries.map((item, idx) => ({
      id: `${stmtId}-tx-${idx + 1}`,
      statementId: stmtId,
      date: item.date,
      rawDescription: item.rawDescription,
      branch: item.branch,
      cargo: item.cargo,
      abono: item.abono,
    }));

  const rawTransactions: StoredRawTransaction[] = [
    ...mapBatch(novCcId, novCcRaw),
    ...mapBatch(novTcId, novTcRaw),
    ...mapBatch(octCcId, octCcRaw),
    ...mapBatch(octTcId, octTcRaw),
    ...mapBatch(sepCcId, sepCcRaw),
  ];

  return { statements, rawTransactions };
}
