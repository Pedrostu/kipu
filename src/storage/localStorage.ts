import type { PersistedAppState } from '../types/finance';

export const STORAGE_KEY = 'cartolacl_state_v1';

export function createEmptyState(): PersistedAppState {
  return {
    version: 1,
    statements: [],
    rawTransactions: [],
    userRules: {},
    manualOverrides: {},
  };
}

export function loadPersistedState(): PersistedAppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyState();
    const parsed = JSON.parse(raw) as Partial<PersistedAppState>;
    if (
      parsed &&
      parsed.version === 1 &&
      Array.isArray(parsed.statements) &&
      Array.isArray(parsed.rawTransactions)
    ) {
      return {
        version: 1,
        statements: parsed.statements,
        rawTransactions: parsed.rawTransactions,
        userRules: parsed.userRules ?? {},
        manualOverrides: parsed.manualOverrides ?? {},
      };
    }
    return createEmptyState();
  } catch {
    return createEmptyState();
  }
}

export function savePersistedState(state: PersistedAppState): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function clearPersistedState(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

export function exportBackupJson(state: PersistedAppState): void {
  const payload = JSON.stringify(state, null, 2);
  const blob = new Blob([payload], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const dateStr = new Date().toISOString().slice(0, 10);

  const a = document.createElement('a');
  a.href = url;
  a.download = `kipu-respaldo-${dateStr}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function importBackupJson(file: File): Promise<PersistedAppState> {
  const text = await file.text();
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('El archivo no contiene un JSON válido.');
  }

  if (
    !parsed ||
    typeof parsed !== 'object' ||
    (parsed as PersistedAppState).version !== 1 ||
    !Array.isArray((parsed as PersistedAppState).statements) ||
    !Array.isArray((parsed as PersistedAppState).rawTransactions)
  ) {
    throw new Error(
      'El formato del respaldo no corresponde a un archivo exportado por Kipu.'
    );
  }

  const candidate = parsed as PersistedAppState;
  return {
    version: 1,
    statements: candidate.statements,
    rawTransactions: candidate.rawTransactions,
    userRules: candidate.userRules ?? {},
    manualOverrides: candidate.manualOverrides ?? {},
  };
}
