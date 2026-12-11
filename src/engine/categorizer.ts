import type {
  CategoryId,
  CategoryMeta,
  ManualOverridesMap,
  StoredRawTransaction,
  Transaction,
  TransactionType,
  UserRulesMap,
} from '../types/finance';

export const CATEGORIES: Record<CategoryId, CategoryMeta> = {
  cuentas_hogar: {
    id: 'cuentas_hogar',
    label: 'Cuentas del hogar',
    shortLabel: 'Hogar',
    color: '#2E7A6A',
    bgClass: 'bg-[#E4F0EC] dark:bg-[#192D28]',
    textClass: 'text-[#215A4E] dark:text-[#8DD1BD]',
    borderClass: 'border-[#C4DFD6] dark:border-[#284A42]',
    isExpense: true,
    description: 'Arriendo, gastos comunes, luz, agua, gas, Edipro, ComunidadFeliz, Servipag, Sencillito, Unired',
  },
  telefono_internet: {
    id: 'telefono_internet',
    label: 'Teléfono e internet',
    shortLabel: 'Tel/Internet',
    color: '#5DB8B2',
    bgClass: 'bg-[#E6F4F3] dark:bg-[#182C2B]',
    textClass: 'text-[#2B6E69] dark:text-[#8CD6D0]',
    borderClass: 'border-[#C5E4E1] dark:border-[#274A48]',
    isExpense: true,
    description: 'Entel, Movistar, Claro, WOM, VTR, Mundo, GTD',
  },
  supermercado: {
    id: 'supermercado',
    label: 'Supermercado',
    shortLabel: 'Supermercado',
    color: '#678B65',
    bgClass: 'bg-[#E8F0E5] dark:bg-[#1D2B1D]',
    textClass: 'text-[#3F5E3E] dark:text-[#A4C9A1]',
    borderClass: 'border-[#CCDDC6] dark:border-[#2F462F]',
    isExpense: true,
    description: 'Jumbo, Lider, Unimarc, Santa Isabel, Tottus, aCuenta',
  },
  cafe_snacks: {
    id: 'cafe_snacks',
    label: 'Café y snacks',
    shortLabel: 'Café/Snacks',
    color: '#B5CC68',
    bgClass: 'bg-[#F0F4DF] dark:bg-[#272D19]',
    textClass: 'text-[#5A6B25] dark:text-[#CDE089]',
    borderClass: 'border-[#DCE5B8] dark:border-[#404A28]',
    isExpense: true,
    description: 'Starbucks/SBX, Juan Valdez, Dunkin, cafeterías',
  },
  gastos_hormiga: {
    id: 'gastos_hormiga',
    label: 'Gastos hormiga',
    shortLabel: 'Hormiga',
    color: '#C98A6B',
    bgClass: 'bg-[#F8EEE8] dark:bg-[#2E211A]',
    textClass: 'text-[#8C5236] dark:text-[#E5B095]',
    borderClass: 'border-[#E9D2C4] dark:border-[#4D362A]',
    isExpense: true,
    description: 'Vendomatica, Oxxo, OK Market, Pronto, kioskos o compras <= $3.000',
  },
  restaurantes_delivery: {
    id: 'restaurantes_delivery',
    label: 'Restaurantes y Delivery',
    shortLabel: 'Restaurantes',
    color: '#C98A6B',
    bgClass: 'bg-[#F8EFE9] dark:bg-[#2E221B]',
    textClass: 'text-[#8A5035] dark:text-[#E5B398]',
    borderClass: 'border-[#E8D2C5] dark:border-[#4D372B]',
    isExpense: true,
    description: 'PedidosYa, Uber Eats, Rappi, sushi, pizza, bares',
  },
  transporte_combustible: {
    id: 'transporte_combustible',
    label: 'Transporte y Combustible',
    shortLabel: 'Transporte',
    color: '#7BBFA6',
    bgClass: 'bg-[#E7F4EE] dark:bg-[#192D26]',
    textClass: 'text-[#286350] dark:text-[#96D9C2]',
    borderClass: 'border-[#C6E3D7] dark:border-[#284A3E]',
    isExpense: true,
    description: 'Copec, Shell, Petrobras, Aramco, Uber, Cabify, DiDi, TAG, parking, Metro/Bip',
  },
  salud_seguros: {
    id: 'salud_seguros',
    label: 'Salud y Seguros',
    shortLabel: 'Salud/Seguros',
    color: '#A2AB79',
    bgClass: 'bg-[#EFF2E5] dark:bg-[#25291C]',
    textClass: 'text-[#59613A] dark:text-[#C5CE9F]',
    borderClass: 'border-[#D9DFC3] dark:border-[#3D442D]',
    isExpense: true,
    description: 'Farmacias Cruz Verde, Salcobrand, Ahumada, clínicas, Isapre, Fonasa, MetLife',
  },
  compras_retail: {
    id: 'compras_retail',
    label: 'Compras y Retail',
    shortLabel: 'Retail',
    color: '#B57B6E',
    bgClass: 'bg-[#F5ECEA] dark:bg-[#2C1F1D]',
    textClass: 'text-[#7A473D] dark:text-[#DDA69B]',
    borderClass: 'border-[#E3CDC9] dark:border-[#4A322F]',
    isExpense: true,
    description: 'MercadoLibre, Falabella, Paris, Ripley, Zara, H&M, Shein',
  },
  ocio_suscripciones: {
    id: 'ocio_suscripciones',
    label: 'Ocio y Suscripciones',
    shortLabel: 'Suscripciones',
    color: '#5DB8B2',
    bgClass: 'bg-[#E8F4F3] dark:bg-[#192C2B]',
    textClass: 'text-[#296B66] dark:text-[#8FD4CF]',
    borderClass: 'border-[#C7E3E0] dark:border-[#284846]',
    isExpense: true,
    description: 'Spotify, Netflix, Disney+, Prime, Meli+, cine, entradas',
  },
  costos_financieros: {
    id: 'costos_financieros',
    label: 'Costos financieros',
    shortLabel: 'Financieros',
    color: '#C29B59',
    bgClass: 'bg-[#F7F1E2] dark:bg-[#2B2416]',
    textClass: 'text-[#7C5E26] dark:text-[#E2C282]',
    borderClass: 'border-[#E5D7B6] dark:border-[#4A3E24]',
    isExpense: true,
    description: 'Intereses línea de crédito, impuestos, comisiones, mantención',
  },
  transferencias_terceros: {
    id: 'transferencias_terceros',
    label: 'Transferencias a terceros',
    shortLabel: 'Transferencias',
    color: '#678B65',
    bgClass: 'bg-[#EAEFE7] dark:bg-[#1E2A1E]',
    textClass: 'text-[#3F5C3E] dark:text-[#A5C6A2]',
    borderClass: 'border-[#CEDBC8] dark:border-[#304530]',
    isExpense: true,
    description: 'Traspasos enviados a otras personas o comercios (TRASPASO A:)',
  },
  movimientos_internos: {
    id: 'movimientos_internos',
    label: 'Movimientos internos',
    shortLabel: 'Internos',
    color: '#9AA399',
    bgClass: 'bg-[#F1EEE7] dark:bg-[#222524]',
    textClass: 'text-[#5C665E] dark:text-[#A0A7A3]',
    borderClass: 'border-[#DDD9CE] dark:border-[#343937]',
    isExpense: false,
    isInternal: true,
    description: 'Traspasos entre cuentas propias o línea de crédito (excluidos de gasto/ingreso real)',
  },
  ingresos: {
    id: 'ingresos',
    label: 'Ingresos',
    shortLabel: 'Ingresos',
    color: '#2E7A6A',
    bgClass: 'bg-[#E4EDD6] dark:bg-[#183028]',
    textClass: 'text-[#245F53] dark:text-[#8DD1BD]',
    borderClass: 'border-[#C6DCB6] dark:border-[#244E40]',
    isExpense: false,
    isIncome: true,
    description: 'Sueldos, honorarios, reembolsos y abonos reales',
  },
  otros: {
    id: 'otros',
    label: 'Otros gastos',
    shortLabel: 'Otros',
    color: '#A2AB79',
    bgClass: 'bg-[#F3EFE6] dark:bg-[#232625]',
    textClass: 'text-[#5C6359] dark:text-[#A8AFA9]',
    borderClass: 'border-[#DFDACB] dark:border-[#353B39]',
    isExpense: true,
    description: 'Movimientos no clasificados en las categorías anteriores',
  },
};

export const CATEGORY_LIST: CategoryMeta[] = Object.values(CATEGORIES);

export const EXPENSE_CATEGORY_IDS: CategoryId[] = CATEGORY_LIST.filter(
  (c) => c.isExpense
).map((c) => c.id);

export function stripAccents(input: string): string {
  return input.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function toTitleCase(input: string): string {
  return input
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

interface BrandRule {
  pattern: RegExp;
  canonical: string;
}

const CANONICAL_BRANDS: BrandRule[] = [
  { pattern: /\bSBX\b|STARBUCKS/i, canonical: 'Starbucks' },
  { pattern: /VENDOMATICA/i, canonical: 'Vendomatica' },
  { pattern: /\bCOPEC\b/i, canonical: 'Copec' },
  { pattern: /\bPRONTO\b/i, canonical: 'Pronto Copec' },
  { pattern: /\bSHELL\b/i, canonical: 'Shell' },
  { pattern: /\bPETROBRAS\b/i, canonical: 'Petrobras' },
  { pattern: /\bARAMCO\b/i, canonical: 'Aramco' },
  { pattern: /\bLIDER(?:\.CL)?\b/i, canonical: 'Lider' },
  { pattern: /\bJUMBO\b/i, canonical: 'Jumbo' },
  { pattern: /\bUNIMARC\b/i, canonical: 'Unimarc' },
  { pattern: /SANTA\s+ISABEL/i, canonical: 'Santa Isabel' },
  { pattern: /\bTOTTUS\b/i, canonical: 'Tottus' },
  { pattern: /\bACUENTA\b/i, canonical: 'aCuenta' },
  { pattern: /MERCADO\s*LIBRE|MERCADOLIBRE/i, canonical: 'MercadoLibre' },
  { pattern: /\bMELIMAS\b|MELI\+/i, canonical: 'Meli+' },
  { pattern: /DISNEY\s*(?:PLUS|\+)/i, canonical: 'Disney+' },
  { pattern: /\bSPOTIFY\b/i, canonical: 'Spotify' },
  { pattern: /\bNETFLIX\b/i, canonical: 'Netflix' },
  { pattern: /AMAZON\s*PRIME|PRIME\s*VIDEO/i, canonical: 'Amazon Prime' },
  { pattern: /\bMETLIFE\b/i, canonical: 'MetLife Seguros' },
  { pattern: /\bAHUM\b|AHUMADA/i, canonical: 'Farmacias Ahumada' },
  { pattern: /CRUZ\s+VERDE/i, canonical: 'Farmacias Cruz Verde' },
  { pattern: /SALCOBRAND/i, canonical: 'Salcobrand' },
  { pattern: /NIU\s+SUSHI/i, canonical: 'Niu Sushi' },
  { pattern: /REPUBLIC\s+PARKING/i, canonical: 'Republic Parking' },
  { pattern: /PEDIDOS\s*YA/i, canonical: 'PedidosYa' },
  { pattern: /UBER\s*EATS/i, canonical: 'Uber Eats' },
  { pattern: /\bUBER\b/i, canonical: 'Uber' },
  { pattern: /\bCABIFY\b/i, canonical: 'Cabify' },
  { pattern: /\bDIDI\b/i, canonical: 'DiDi' },
  { pattern: /\bRAPPI\b/i, canonical: 'Rappi' },
  { pattern: /\bENTEL\b/i, canonical: 'Entel' },
  { pattern: /\bMOVISTAR\b/i, canonical: 'Movistar' },
  { pattern: /\bWOM\b/i, canonical: 'WOM' },
  { pattern: /\bVTR\b/i, canonical: 'VTR' },
  { pattern: /\bCLARO\b/i, canonical: 'Claro' },
  { pattern: /\bMUNDO\b/i, canonical: 'Mundo' },
  { pattern: /\bGTD\b/i, canonical: 'GTD' },
  { pattern: /\bOXXO\b/i, canonical: 'Oxxo' },
  { pattern: /OK\s*MARKET/i, canonical: 'OK Market' },
  { pattern: /JUAN\s+VALDEZ/i, canonical: 'Juan Valdez' },
  { pattern: /\bDUNKIN\b/i, canonical: 'Dunkin' },
  { pattern: /\bFALABELLA\b/i, canonical: 'Falabella' },
  { pattern: /\bRIPLEY\b/i, canonical: 'Ripley' },
  { pattern: /\bPARIS\b/i, canonical: 'Paris' },
  { pattern: /\bZARA\b/i, canonical: 'Zara' },
  { pattern: /\bH&M\b/i, canonical: 'H&M' },
  { pattern: /\bSHEIN\b/i, canonical: 'Shein' },
  { pattern: /\bENEL\b/i, canonical: 'Enel' },
  { pattern: /AGUAS\s+ANDINAS/i, canonical: 'Aguas Andinas' },
  { pattern: /\bESSBIO\b/i, canonical: 'Essbio' },
  { pattern: /\bEDIPRO\b/i, canonical: 'Edipro' },
  { pattern: /COMUNIDAD\s*FELIZ/i, canonical: 'ComunidadFeliz' },
  { pattern: /\bSERVIPAG\b/i, canonical: 'Servipag' },
  { pattern: /\bSENCILLITO\b/i, canonical: 'Sencillito' },
  { pattern: /\bUNIRED\b/i, canonical: 'Unired' },
  { pattern: /\bCINEMARK\b/i, canonical: 'Cinemark' },
  { pattern: /\bCINEPLANET\b/i, canonical: 'Cineplanet' },
  { pattern: /\bMETROGAS\b/i, canonical: 'Metrogas' },
  { pattern: /CASC\s+SALA\s+PROCEDI/i, canonical: 'CASC Sala Procedimientos' },
];

const INTERNAL_PATTERNS: RegExp[] = [
  /TRASPASO\s+A\s+CUENTA\s*:/i,
  /TRASPASO\s+DE\s+CUENTA\s*:/i,
  /TRANSFERENCIA\s+DESDE\s+LINEA\s+DE\s+CRED/i,
  /PAGO\s+LINEA\s+DE\s+CRED/i,
  /ABONO\s+LINEA\s+DE\s+CRED/i,
  /USO\s+LINEA\s+DE\s+CRED/i,
  /TRASPASO\s+A\s+LINEA/i,
  /TRASPASO\s+ENTRE\s+CUENTAS/i,
  /PAGO\s+TARJETA\s+DE\s+CRED/i,
  /ABONO\s+DESDE\s+LINEA/i,
];

export interface CleanedMerchantInfo {
  merchant: string;
  normalizedMerchant: string;
  recipient?: string;
  isInternalTransfer: boolean;
}

export function cleanMerchantName(rawDescription: string): CleanedMerchantInfo {
  const trimmed = rawDescription.replace(/\s+/g, ' ').trim();
  const asciiUpper = stripAccents(trimmed).toUpperCase();

  // 1. Check internal transfers first (before TRASPASO A: third-party check)
  const isInternalTransfer = INTERNAL_PATTERNS.some((rx) => rx.test(asciiUpper));
  if (isInternalTransfer) {
    let label = 'Movimiento interno';
    if (/LINEA\s+DE\s+CRED/.test(asciiUpper)) {
      label = /PAGO|ABONO/.test(asciiUpper)
        ? 'Pago Línea de Crédito'
        : 'Transferencia Línea de Crédito';
    } else if (/TRASPASO\s+A\s+CUENTA/.test(asciiUpper)) {
      label = 'Traspaso a cuenta propia';
    } else if (/TRASPASO\s+DE\s+CUENTA/.test(asciiUpper)) {
      label = 'Traspaso desde cuenta propia';
    } else if (/TARJETA\s+DE\s+CRED/.test(asciiUpper)) {
      label = 'Pago Tarjeta de Crédito';
    }
    return {
      merchant: label,
      normalizedMerchant: stripAccents(label).toLowerCase(),
      isInternalTransfer: true,
    };
  }

  // 2. Check third-party outgoing transfers: TRASPASO A:Name
  const transferOutMatch = trimmed.match(
    /^(?:TRASPASO|TRANSFERENCIA|TEF)\s+A\s*:\s*(.+)$/i
  );
  if (transferOutMatch) {
    let rawName = transferOutMatch[1]
      .replace(/\b(?:INTERNET|CENTRAL|OF\.?\s*[A-ZÁÉÍÓÚÑ]+)\b/gi, '')
      .replace(/\s+/g, ' ')
      .trim();
    const recipient = toTitleCase(rawName || 'Destinatario');
    return {
      merchant: recipient,
      normalizedMerchant: `traspaso:${stripAccents(recipient).toLowerCase()}`,
      recipient,
      isInternalTransfer: false,
    };
  }

  // 3. Check incoming transfers: TRASPASO DE:Name
  const transferInMatch = trimmed.match(
    /^(?:TRASPASO|TRANSFERENCIA|TEF)\s+DE\s*:\s*(.+)$/i
  );
  if (transferInMatch) {
    const sender = toTitleCase(
      transferInMatch[1]
        .replace(/\b(?:INTERNET|CENTRAL)\b/gi, '')
        .replace(/\s+/g, ' ')
        .trim()
    );
    return {
      merchant: sender || 'Abono transferencia',
      normalizedMerchant: `abono:${stripAccents(sender || 'transferencia').toLowerCase()}`,
      isInternalTransfer: false,
    };
  }

  // 4. Special multi-line ABONO SEGUN INSTRUC. ... DETALLE:...
  if (/ABONO\s+SEGUN\s+INSTRUC/i.test(asciiUpper)) {
    const detalleMatch = trimmed.match(/DETALLE\s*:\s*(.+)$/i);
    if (detalleMatch) {
      const cleanedSub = cleanCommercialGlosa(detalleMatch[1]);
      return {
        merchant: `Devolución ${cleanedSub}`,
        normalizedMerchant: `abono:${stripAccents(cleanedSub).toLowerCase()}`,
        isInternalTransfer: false,
      };
    }
  }

  // 5. Salary payment
  if (/PAGO\s*:?\s*DE\s+SUELDOS/i.test(asciiUpper)) {
    return {
      merchant: 'Pago de Sueldo',
      normalizedMerchant: 'pago de sueldo',
      isInternalTransfer: false,
    };
  }

  // 6. Standard commercial glosa cleanup
  const merchant = cleanCommercialGlosa(trimmed);
  const normalizedMerchant = stripAccents(merchant)
    .toLowerCase()
    .replace(/[^a-z0-9+.\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  return {
    merchant,
    normalizedMerchant: normalizedMerchant || 'movimiento',
    isInternalTransfer: false,
  };
}

function cleanCommercialGlosa(input: string): string {
  let text = input.replace(/\s+/g, ' ').trim();

  // Strip common payment gateway / transaction prefixes (possibly nested, e.g. PAGO:MP *MELIMAS)
  for (let i = 0; i < 3; i++) {
    const next = text
      .replace(/^(?:PAGO|COMPRA|CARGO|ABONO)\s*:\s*/i, '')
      .replace(/^(?:PAC|PAT|TRANSBANK|TBK)\s+/i, '')
      .replace(/^(?:MERPAGO|MERCADOPAGO|MP|WEBPAY|SUMUP|FLOW|GETNET|KUSHKI)\s*[*""']?\s*/i, '')
      .trim();
    if (next === text) break;
    text = next;
  }

  // Strip leading numeric codes like "40585-SBX MALL PL" or "40693 - SBX PDV C"
  text = text.replace(/^\d{3,8}\s*[-–]\s*/, '').trim();

  // Strip trailing/embedded branch or channel noise
  text = text
    .replace(/\bOF\.?\s+(?:CONCEPCION|SANTIAGO|PROVIDENCIA|LAS\s+CONDES|VINA|VALPARAISO|TEMUCO)\b/gi, '')
    .replace(/\b(?:INTERNET|CENTRAL)\b$/gi, '')
    .replace(/[*"]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // Check canonical Chilean brands first
  const ascii = stripAccents(text);
  for (const rule of CANONICAL_BRANDS) {
    if (rule.pattern.test(ascii)) {
      return rule.canonical;
    }
  }

  // Clean trailing punctuation or loose codes
  const polished = text.replace(/\s+\d{5,}$/, '').trim();
  if (!polished) return 'Comercio';

  // Preserve mixed-case acronyms if reasonable, otherwise Title Case
  return toTitleCase(polished);
}

interface KeywordCategoryRule {
  category: CategoryId;
  patterns: RegExp[];
}

const FINANCIAL_COST_PATTERNS: RegExp[] = [
  /INTERES(?:ES)?\s+LINEA/,
  /IMPUESTO\s+LINEA/,
  /COMISION\s+COMPRAS\s+EN\s+EL\s+EXTERIOR/,
  /\bCOMISION(?:ES)?\b/,
  /MANTENCION\s+(?:CUENTA|PLAN|TARJETA)/,
  /\bCOBRO\s+MANTENCION\b/,
  /IMPUESTO\s+(?:TIMBRES|LEY)/,
  /GASTOS\s+COBRANZA/,
  /INTERES\s+(?:MORA|ROTATIVO)/,
];

const KEYWORD_RULES: KeywordCategoryRule[] = [
  {
    category: 'cuentas_hogar',
    patterns: [
      /\bARRIENDO\b/,
      /GASTOS?\s+COMUN(?:ES)?/,
      /\bEDIPRO\b/,
      /COMUNIDAD\s*FELIZ/,
      /\bSERVIPAG\b/,
      /\bSENCILLITO\b/,
      /\bUNIRED\b/,
      /\bENEL\b/,
      /\bCGE\b/,
      /\bCHILQUINTA\b/,
      /\bSAESA\b/,
      /AGUAS\s+ANDINAS/,
      /\bESSBIO\b/,
      /\bESVAL\b/,
      /\bMETROGAS\b/,
      /\bGASCO\b/,
      /\bLIPIGAS\b/,
      /\bABASTIBLE\b/,
      /\bDIVIDENDO\b/,
      /\bCONTRIBUCIONES\b/,
      /\bCUENTA\s+(?:LUZ|AGUA|GAS)\b/,
    ],
  },
  {
    category: 'telefono_internet',
    patterns: [
      /\bENTEL\b/,
      /\bMOVISTAR\b/,
      /\bCLARO\b/,
      /\bWOM\b/,
      /\bVTR\b/,
      /\bMUNDO\b(?:\s+PACIFICO)?/,
      /\bGTD\b/,
      /\bTELSUR\b/,
      /\bSTARLINK\b/,
    ],
  },
  {
    category: 'supermercado',
    patterns: [
      /\bJUMBO\b/,
      /\bLIDER\b/,
      /\bUNIMARC\b/,
      /SANTA\s+ISABEL/,
      /\bTOTTUS\b/,
      /\bACUENTA\b/,
      /MAYORISTA\s*10/,
      /\bALVI\b/,
      /\bERBI\b/,
      /\bSPID\b/,
      /SUPERMERCADO/,
    ],
  },
  {
    category: 'ocio_suscripciones',
    patterns: [
      /\bSPOTIFY\b/,
      /\bNETFLIX\b/,
      /\bDISNEY\b/,
      /PRIME\s*VIDEO|AMAZON\s*PRIME/,
      /\bHBO\b|\bMAX\s+STREAMING\b/,
      /\bMELIMAS\b|MELI\+/,
      /YOUTUBE\s*(?:PREMIUM|MUSIC)?/,
      /APPLE\.COM\/BILL/,
      /\bSTEAM\b|\bPLAYSTATION\b|\bXBOX\b|\bNINTENDO\b/,
      /\bCINEMARK\b|\bCINEPLANET\b|\bHOYTS\b|\bCINEPOLIS\b|\bCINE\b/,
      /\bPUNTOTICKET\b|\bTICKETMASTER\b|\bENTRADAS\b/,
      /SMART\s*FIT|GIMNASIO/,
    ],
  },
  {
    category: 'salud_seguros',
    patterns: [
      /\bFARMACIA\b/,
      /CRUZ\s+VERDE/,
      /SALCOBRAND/,
      /\bAHUM\b|AHUMADA/,
      /DR\.?\s*SIMI/,
      /\bKNOP\b/,
      /\bCLINICA\b|\bHOSPITAL\b/,
      /INTEGRAMEDICA|REDSALUD|\bBUPA\b|UC\s+CHRISTUS/,
      /SALA\s+PROCEDI/,
      /LABORATORIO|DENTAL|ODONTOLOG/,
      /\bISAPRE\b|\bCOLMENA\b|\bCONSALUD\b|\bBANMEDICA\b|CRUZ\s+BLANCA|\bFONASA\b/,
      /\bMETLIFE\b|BICE\s+VIDA/,
      /\bSEGURO(?:S)?\b/,
      /\bNUTRINBODY\b/,
    ],
  },
  {
    category: 'cafe_snacks',
    patterns: [
      /STARBUCKS|\bSBX\b/,
      /JUAN\s+VALDEZ/,
      /\bDUNKIN\b/,
      /\bCASTANO\b/,
      /\bCAFE\b|\bCAFETERIA\b|\bCOFFEE\b/,
      /PANADERIA|PASTELERIA|HELADERIA/,
      /\bENTREGRADOS\b/,
    ],
  },
  {
    category: 'restaurantes_delivery',
    patterns: [
      /PEDIDOS\s*YA/,
      /UBER\s*EATS/,
      /\bRAPPI\b/,
      /\bJUSTO\b/,
      /\bSUSHI\b|\bPIZZA\b|PAPA\s*JOHNS|DOMINOS/,
      /MCDONALD|BURGER\s*KING|\bKFC\b|WENDY|SUBWAY|\bMELT\b/,
      /\bRESTAURANT|\bRESTORAN\b|\bBAR\b|\bPUB\b|\bSHAWARMA\b/,
    ],
  },
  {
    category: 'transporte_combustible',
    patterns: [
      /\bCOPEC\b|\bSHELL\b|\bPETROBRAS\b|\bARAMCO\b|\bESMAX\b|\bTERPEL\b/,
      /\bUBER\b|\bCABIFY\b|\bDIDI\b/,
      /\bTAG\b|AUTOPISTA|COSTANERA\s+NORTE|VESPUCIO|\bPEAJE\b/,
      /\bPARKING\b|ESTACIONAMIENTO/,
      /\bMETRO\b|\bBIP\b|RED\s+MOVILIDAD/,
      /\bTURBUS\b|\bPULLMAN\b|\bLATAM\b|SKY\s+AIRLINE|\bJETSMART\b/,
      /BENCINA|COMBUSTIBLE/,
    ],
  },
  {
    category: 'compras_retail',
    patterns: [
      /MERCADO\s*LIBRE|MERCADOLIBRE/,
      /\bFALABELLA\b|\bPARIS\b|\bRIPLEY\b/,
      /\bZARA\b|\bH&M\b|\bSHEIN\b|ALIEXPRESS|\bAMAZON\b|\bTEMU\b/,
      /\bSODIMAC\b|\bEASY\b|HOMECENTER|CASAIDEAS/,
      /PC\s*FACTORY|SP\s*DIGITAL/,
      /\bNIKE\b|\bADIDAS\b|\bDECATHLON\b|\bPREUNIC\b|\bMAICAO\b/,
      /\bCOMERCIAL\b/,
    ],
  },
  {
    category: 'gastos_hormiga',
    patterns: [
      /VENDOMATICA/,
      /\bOXXO\b/,
      /OK\s*MARKET/,
      /\bPRONTO\b/,
      /SPACIO\s*1|\bUPA\b/,
      /\bKIOSKO\b|\bQUIOSCO\b|\bALMACEN\b|\bBAZAR\b/,
    ],
  },
];

const RECURRING_HINTS: RegExp[] = [
  /SPOTIFY|NETFLIX|DISNEY|PRIME|MELIMAS|MELI\+|YOUTUBE|APPLE\.COM/,
  /\bPAC\b|\bPAT\b|CARGO\s+SEGURO|METLIFE|ISAPRE|EDIPRO|COMUNIDAD/,
  /ENTEL|MOVISTAR|WOM|VTR|CLARO|MUNDO|GTD/,
];

export function categorizeTransaction(
  raw: StoredRawTransaction,
  userRules: UserRulesMap = {},
  manualOverrides: ManualOverridesMap = {}
): Transaction {
  const type: TransactionType = raw.cargo > 0 ? 'cargo' : 'abono';
  const amount = raw.cargo > 0 ? raw.cargo : raw.abono;
  const cleaned = cleanMerchantName(raw.rawDescription);
  const asciiAll = stripAccents(
    `${raw.rawDescription} ${cleaned.merchant}`
  ).toUpperCase();

  const isRecurringHint =
    type === 'cargo' && RECURRING_HINTS.some((rx) => rx.test(asciiAll));

  const base: Omit<Transaction, 'category' | 'categorySource'> = {
    id: raw.id,
    statementId: raw.statementId,
    date: raw.date,
    rawDescription: raw.rawDescription,
    merchant: cleaned.merchant,
    normalizedMerchant: cleaned.normalizedMerchant,
    recipient: cleaned.recipient,
    branch: raw.branch,
    type,
    amount,
    balance: raw.balance,
    isRecurringHint,
  };

  // 1. Explicit per-transaction manual override
  if (manualOverrides[raw.id]) {
    return {
      ...base,
      category: manualOverrides[raw.id],
      categorySource: 'manual_override',
    };
  }

  // 2. Learned local user rule (normalizedMerchant -> CategoryId)
  if (userRules[cleaned.normalizedMerchant]) {
    return {
      ...base,
      category: userRules[cleaned.normalizedMerchant],
      categorySource: 'user_rule',
    };
  }

  // 3. Internal transfers (excluded from real income & real expense)
  if (cleaned.isInternalTransfer) {
    return { ...base, category: 'movimientos_internos', categorySource: 'rule' };
  }

  // 4. Financial costs
  if (
    type === 'cargo' &&
    FINANCIAL_COST_PATTERNS.some((rx) => rx.test(asciiAll))
  ) {
    return { ...base, category: 'costos_financieros', categorySource: 'rule' };
  }

  // 5. Outgoing third-party transfers
  if (type === 'cargo' && cleaned.recipient) {
    return {
      ...base,
      category: 'transferencias_terceros',
      categorySource: 'rule',
    };
  }

  // 6. Income (abonos that are not internal transfers)
  if (type === 'abono') {
    return { ...base, category: 'ingresos', categorySource: 'rule' };
  }

  // 7. Chilean merchant & keyword rules
  for (const rule of KEYWORD_RULES) {
    if (rule.patterns.some((rx) => rx.test(asciiAll))) {
      return { ...base, category: rule.category, categorySource: 'rule' };
    }
  }

  // 8. Automatic Gastos Hormiga rule: uncategorized cargos <= $3.000 CLP
  if (type === 'cargo' && amount > 0 && amount <= 3000) {
    return { ...base, category: 'gastos_hormiga', categorySource: 'rule' };
  }

  // 9. Fallback
  return { ...base, category: 'otros', categorySource: 'rule' };
}

export function categorizeAllTransactions(
  rawTransactions: StoredRawTransaction[],
  userRules: UserRulesMap,
  manualOverrides: ManualOverridesMap
): Transaction[] {
  return rawTransactions.map((raw) =>
    categorizeTransaction(raw, userRules, manualOverrides)
  );
}
