// Ambiente local do e2e: .dev.vars FICTÍCIO + seed. Sem segredo real (valores de
// docs/contracts/services.md "Seed e2e local"; só funcionam com ENVIRONMENT=development).
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export const WEB_DIR = join(__dirname, '../../apps/web');
export const DEV_VARS = join(WEB_DIR, '.dev.vars');

export const FAKE_DEV_VARS = {
  ABAP_ACCESS_PASSWORD: 'e2e-local-admin-password-0000',
  SESSION_SECRET: 'e2e-local-session-secret-not-a-real-secret-0000',
  E2E_GUEST_PASSWORD: 'e2e-local-guest-password-0000',
};

export const SEED = {
  guestEmail: 'e2e-guest@example.test',
  ownProject: 'prj-91-e2e-alfa',
  otherProject: 'prj-92-e2e-beta',
};

export function parseDevVars(txt: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const line of txt.split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m) out[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
  return out;
}

/** Cria apps/web/.dev.vars fictício se não existir (nunca sobrescreve) e devolve os valores. */
export function ensureDevVars(): Record<string, string> {
  if (!existsSync(DEV_VARS)) {
    const body = Object.entries(FAKE_DEV_VARS).map(([k, v]) => `${k}=${v}`).join('\n');
    writeFileSync(DEV_VARS, `# Gerado por tests/e2e (fictício, só development; ignorado pelo Git)\n${body}\n`);
  }
  return parseDevVars(readFileSync(DEV_VARS, 'utf8'));
}

/** Flowable local, quando quem roda o teste informa um: acrescenta ao .dev.vars. Sem ele, os testes de execução são pulados. */
const FLOWABLE = ['FLOWABLE_BASE_URL', 'FLOWABLE_API_USERNAME', 'FLOWABLE_API_PASSWORD'];
export function flowableDevVars(): boolean {
  const vars = ensureDevVars();
  const missing = FLOWABLE.filter((k) => process.env[k] && vars[k] !== process.env[k]);
  if (missing.length) writeFileSync(DEV_VARS, `${readFileSync(DEV_VARS, 'utf8').split('\n').filter((l) => !missing.some((k) => l.startsWith(`${k}=`))).join('\n').trimEnd()}\n${missing.map((k) => `${k}=${process.env[k]}`).join('\n')}\n`);
  return FLOWABLE.every((k) => process.env[k] ?? vars[k]);
}

/** Comando de banco antes do servidor: idempotente; E2E_DB_RESET=1 recria o D1 local do zero. */
export const DB_CMD = process.env.E2E_DB_RESET === '1'
  ? 'pnpm --filter web db:reset:local && pnpm --filter web db:seed:e2e'
  : 'pnpm --filter web db:migrate:local && pnpm --filter web db:seed && pnpm --filter web db:seed:e2e';
