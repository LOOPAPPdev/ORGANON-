/** Spreadsheet sync banner of the dashboard (same arithmetic and copy as ABAP dashboard.tsx). */
export interface SyncOutcome {
  result?: { applied: { changes: number; evidence: number }; skippedConflicts: readonly unknown[]; plan: { issues: readonly unknown[] }; invalidEvidence: readonly unknown[] };
  error?: string;
  notConnected?: boolean;
}

export interface Banner {
  applied: number;
  conflicts: number;
  invalid: number;
  error: string | null;
  notConnected: boolean;
}

/** Same arithmetic as ABAP dashboard loader. */
export function bannerFrom(sync: SyncOutcome | null | undefined): Banner | null {
  if (!sync) return null;
  return {
    applied: sync.result ? sync.result.applied.changes + sync.result.applied.evidence : 0,
    conflicts: sync.result?.skippedConflicts.length ?? 0,
    invalid: sync.result ? sync.result.plan.issues.length + sync.result.invalidEvidence.length : 0,
    error: sync.error ?? null,
    notConnected: Boolean(sync.notConnected),
  };
}

export function bannerText(b: Banner) {
  return b.notConnected
    ? 'Planilha ainda não conectada: os dados mostrados são os do app.'
    : b.error
      ? `Não foi possível ler a planilha: ${b.error}`
      : `Planilha lida agora: ${b.applied} alteração(ões) aplicada(s)` +
        (b.conflicts ? `, ${b.conflicts} conflito(s) aguardando decisão` : '') +
        (b.invalid ? `, ${b.invalid} célula(s) inválida(s)` : '') +
        '.';
}

