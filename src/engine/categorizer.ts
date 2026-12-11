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
    color: '#2B5B6C',
    bgClass: 'bg-[#E9F1F3] dark:bg-[#192A30]',
    textClass: 'text-[#224A58] dark:text-[#8EC4D4]',
    borderClass: 'border-[#C9DCE1] dark:border-[#2A454E]',
    isExpense: true,
    description: 'Arriendo, gastos comunes, luz, agua, gas, Edipro, ComunidadFeliz, Servipag, Sencillito, Unired',
  },
  telefono_internet: {
    id: 'telefono_internet',
    label: 'Teléfono e internet',
    shortLabel: 'Tel/Internet',
    color: '#5B6E8A',
    bgClass: 'bg-[#EEF1F5] dark:bg-[#1D242E]',
    textClass: 'text-[#42536C] dark:text-[#A4B8D4]',
    borderClass: 'border-[#D4DCE6] dark:border-[#2F3A4A]',
    isExpense: true,
    description: 'Entel, Movistar, Claro, WOM, VTR, Mundo, GTD',
  },
  supermercado: {
    id: 'supermercado',
    label: 'Supermercado',
    shortLabel: 'Supermercado',
    color: '#4A7C6B',
    bgClass: 'bg-[#E8F2EE] dark:bg-[#182B24]',
    textClass: 'text-[#2D5A4B] dark:text-[#86C7B0]',
    borderClass: 'border-[#C7DDD5] dark:border-[#27463B]',
    isExpense: true,
    description: 'Jumbo, Lider, Unimarc, Santa Isabel, Tottus, aCuenta',
  },
  cafe_snacks: {
    id: 'cafe_snacks',
    label: 'Café y snacks',
    shortLabel: 'Café/Snacks',
    color: '#B8864B',
    bgClass: 'bg-[#F7F1E8] dark:bg-[#2C2318]',
    textClass: 'text-[#7F5A2B] dark:text-[#DFB67E]',
    borderClass: 'border-[#E6D6BE] dark:border-[#493A26]',
    isExpense: true,
    description: 'Starbucks/SBX, Juan Valdez, Dunkin, cafeterías',
  },
  gastos_hormiga: {
    id: 'gastos_hormiga',
    label: 'Gastos hormiga',
    shortLabel: 'Hormiga',
    color: '#B85C4F',
    bgClass: 'bg-[#F8ECEA] dark:bg-[#2D1D1B]',
    textClass: 'text-[#8C3D32] dark:text-[#E5988D]',
    borderClass: 'border-[#E8CCC7] dark:border-[#4E302C]',
    isExpense: true,
    description: 'Vendomatica, Oxxo, OK Market, Pronto, kioskos o compras <= $3.000',
  },
  restaurantes_delivery: {
    id: 'restaurantes_delivery',
    label: 'Restaurantes y Delivery',
    shortLabel: 'Restaurantes',
    color: '#C47A53',
    bgClass: 'bg-[#F9F0EA] dark:bg-[#2E2119]',
    textClass: 'text-[#8F5232] dark:text-[#E6A987]',
    borderClass: 'border-[#EAD4C6] dark:border-[#4D3628]',
    isExpense: true,
    description: 'PedidosYa, Uber Eats, Rappi, sushi, pizza, bares',
  },
  transporte_combustible: {
    id: 'transporte_combustible',
    label: 'Transporte y Combustible',
    shortLabel: 'Transporte',
    color: '#3E6B7E',
    bgClass: 'bg-[#EAF1F4] dark:bg-[#192830]',
    textClass: 'text-[#2B4E5E] dark:text-[#8FBED1]',
    borderClass: 'border-[#CADBE3] dark:border-[#2A4350]',
    isExpense: true,
    description: 'Copec, Shell, Petrobras, Aramco, Uber, Cabify, DiDi, TAG, parking, Metro/Bip',
  },
  salud_seguros: {
    id: 'salud_seguros',
    label: 'Salud y Seguros',
    shortLabel: 'Salud/Seguros',
    color: '#5F8D7E',
    bgClass: 'bg-[#EBF3F0] dark:bg-[#1A2B26]',
    textClass: 'text-[#395F53] dark:text-[#92C9B7]',
    borderClass: 'border-[#CCE0D9] dark:border-[#2B473F]',
    isExpense: true,
    description: 'Farmacias Cruz Verde, Salcobrand, Ahumada, clínicas, Isapre, Fonasa, MetLife',
  },
  compras_retail: {
    id: 'compras_retail',
    label: 'Compras y Retail',
    shortLabel: 'Retail',
    color: '#8C4E5D',
    bgClass: 'bg-[#F4EBED] dark:bg-[#2B1C20]',
    textClass: 'text-[#6D3845] dark:text-[#DA9AA8]',
    borderClass: 'border-[#E1CCD1] dark:border-[#4A2E35]',
    isExpense: true,
    description: 'MercadoLibre, Falabella, Paris, Ripley, Zara, H&M, Shein',
  },
  ocio_suscripciones: {
    id: 'ocio_suscripciones',
    label: 'Ocio y Suscripciones',
    shortLabel: 'Suscripciones',
    color: '#6E5A7A',
    bgClass: 'bg-[#F1EEF4] dark:bg-[#251E2A]',
    textClass: 'text-[#52405D] dark:text-[#C4AED4]',
    borderClass: 'border-[#DAD2E1] dark:border-[#3E3247]',
    isExpense: true,
    description: 'Spotify, Netflix, Disney+, Prime, Meli+, cine, entradas',
  },
  costos_financieros: {
    id: 'costos_financieros',
    label: 'Costos financieros',
    shortLabel: 'Financieros',
    color: '#A6853C',
    bgClass: 'bg-[#F6F1E4] dark:bg-[#2A2416]',
    textClass: 'text-[#785D22] dark:text-[#DFC178]',
    borderClass: 'border-[#E4D7B8] dark:border-[#4A3E24]',
    isExpense: true,
    description: 'Intereses línea de crédito, impuestos, comisiones, mantención',
  },
  transferencias_terceros: {
    id: 'transferencias_terceros',
    label: 'Transferencias a terceros',
    shortLabel: 'Transferencias',
    color: '#4A5568',
    bgClass: 'bg-[#EFEFF2] dark:bg-[#22262B]',
    textClass: 'text-[#3A4352] dark:text-[#B5BFC9]',
    borderClass: 'border-[#D5D8DF] dark:border-[#363C44]',
    isExpense: true,
    description: 'Traspasos enviados a otras personas o comercios (TRASPASO A:)',
  },
  movimientos_internos: {
    id: 'movimientos_internos',
    label: 'Movimientos internos',
    shortLabel: 'Internos',
    color: '#8C918E',
    bgClass: 'bg-[#F0EFEA] dark:bg-[#222524]',
    textClass: 'text-[#5E6360] dark:text-[#A0A7A3]',
    borderClass: 'border-[#DDDCD5] dark:border-[#343937]',
    isExpense: false,
    isInternal: true,
    description: 'Traspasos entre cuentas propias o línea de crédito (excluidos de gasto/ingreso real)',
  },
  ingresos: {
    id: 'ingresos',
    label: 'Ingresos',
    shortLabel: 'Ingresos',
    color: '#1E6B52',
    bgClass: 'bg-[#E6F0EC] dark:bg-[#173028]',
    textClass: 'text-[#143D32] dark:text-[#86D1B6]',
    borderClass: 'border-[#C4DDD3] dark:border-[#244E40]',
    isExpense: false,
    isIncome: true,
    description: 'Sueldos, honorarios, reembolsos y abonos reales',
  },
  otros: {
    id: 'otros',
    label: 'Otros gastos',
    shortLabel: 'Otros',
    color: '#9CA39F',
    bgClass: 'bg-[#F1F0EC] dark:bg-[#232625]',
    textClass: 'text-[#585E5B] dark:text-[#A8AFA9]',
    borderClass: 'border-[#DFDDD6] dark:border-[#353B39]',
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
