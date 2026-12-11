export type CategoryId =
  | 'cuentas_hogar'
  | 'telefono_internet'
  | 'supermercado'
  | 'cafe_snacks'
  | 'gastos_hormiga'
  | 'restaurantes_delivery'
  | 'transporte_combustible'
  | 'salud_seguros'
  | 'compras_retail'
  | 'ocio_suscripciones'
  | 'costos_financieros'
  | 'transferencias_terceros'
  | 'movimientos_internos'
  | 'ingresos'
  | 'otros';

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  shortLabel: string;
  color: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
  isExpense: boolean;
  isInternal?: boolean;
  isIncome?: boolean;
  description: string;
}

export type AccountType =
  | 'cuenta_corriente'
  | 'cuenta_vista'
  | 'tarjeta_credito'
  | 'otra';

export interface StatementSource {
  id: string;
  label: string;
  accountType: AccountType;
  bankName: string;
  fileName: string;
  periodStart?: string; // YYYY-MM-DD
  periodEnd?: string;   // YYYY-MM-DD
  uploadedAt: string;   // ISO timestamp
  transactionCount: number;
  isSample?: boolean;
}

export type TransactionType = 'cargo' | 'abono';

export interface RawParsedTransaction {
  date: string; // YYYY-MM-DD
  rawDescription: string;
  branch?: string;
  cargo: number;
  abono: number;
  balance?: number;
  page?: number;
}

export interface StoredRawTransaction extends RawParsedTransaction {
  id: string;
  statementId: string;
}

export interface Transaction {
  id: string;
  statementId: string;
  date: string; // YYYY-MM-DD
  rawDescription: string;
  merchant: string;
  normalizedMerchant: string;
  recipient?: string;
  branch?: string;
  type: TransactionType;
  amount: number;
  balance?: number;
  category: CategoryId;
  categorySource: 'rule' | 'user_rule' | 'manual_override';
  isRecurringHint?: boolean;
}

export type UserRulesMap = Record<string, CategoryId>;
export type ManualOverridesMap = Record<string, CategoryId>;

export interface PersistedAppState {
  version: 1;
  statements: StatementSource[];
  rawTransactions: StoredRawTransaction[];
  userRules: UserRulesMap;
  manualOverrides: ManualOverridesMap;
}

export interface ParsedStatementResult {
  bankName: string;
  accountType: AccountType;
  periodStart?: string;
  periodEnd?: string;
  transactions: RawParsedTransaction[];
  warnings: string[];
}
