// CLI dos gates do harness POLIS.
// Uso: node scripts/harness-gate.ts harness/runs/<caso> <G0-intake|…|G6-release|all>
// Saída: tabela de checks; código 0 se tudo passou, 1 se algo falhou, 2 se uso inválido.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { ARTIFACT_SCHEMAS, type ArtifactName, type Artifacts } from '../src/harness/artifacts.ts';
import { GATE_IDS, evaluateGate, evaluateHandoffs, type Check, type GateId } from '../src/harness/gates.ts';

const [runArg, gateArg] = process.argv.slice(2);
if (!runArg || !gateArg || (gateArg !== 'all' && !GATE_IDS.includes(gateArg as GateId))) {
  console.error(`uso: node scripts/harness-gate.ts <pasta-do-caso> <${GATE_IDS.join('|')}|all>`);
  process.exit(2);
}
const runDir = resolve(runArg);
const root = resolve(import.meta.dirname, '..');

// 1. Carrega e valida cada artefato presente.
const artifacts: Artifacts = {};
const schemaChecks: Check[] = [];
for (const name of Object.keys(ARTIFACT_SCHEMAS) as ArtifactName[]) {
  const file = join(runDir, `${name}.json`);
  if (!existsSync(file)) continue;
  const parsed = ARTIFACT_SCHEMAS[name].safeParse(JSON.parse(readFileSync(file, 'utf8')));
  if (parsed.success) Object.assign(artifacts, { [name]: parsed.data });
  else schemaChecks.push({ id: `schema:${name}`, kind: 'auto', ok: false, detail: parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ') });
}

// 2. Verificações que precisam de disco: checksum dos documentos e citação literal dos trechos.
const diskChecks: Check[] = [];
for (const d of artifacts.provenance_manifest?.documents ?? []) {
  const p = [resolve(runDir, d.path), resolve(root, d.path)].find((x) => existsSync(x));
  if (!p) { diskChecks.push({ id: `disco:${d.id}`, kind: 'auto', ok: false, detail: `arquivo não encontrado: ${d.path}` }); continue; }
  const sum = createHash('sha256').update(readFileSync(p)).digest('hex');
  diskChecks.push({ id: `sha256:${d.id}`, kind: 'auto', ok: sum === d.sha256, detail: sum === d.sha256 ? 'checksum confere' : `esperado ${d.sha256.slice(0, 12)}… obtido ${sum.slice(0, 12)}…` });
}
const texts = new Map<string, string>();
for (const c of artifacts.claim_register?.claims ?? []) {
  if (!c.source) continue;
  const file = join(runDir, `${c.source.document_id}.txt`);
  if (!texts.has(file) && existsSync(file)) texts.set(file, readFileSync(file, 'utf8'));
  const text = texts.get(file);
  if (text === undefined) continue;
  const slice = text.slice(c.source.start, c.source.end);
  if (slice !== c.source.quote) diskChecks.push({ id: `trecho:${c.id}`, kind: 'auto', ok: false, detail: `texto[${c.source.start}:${c.source.end}] = "${slice.slice(0, 40)}" ≠ citação` });
}
if (texts.size) diskChecks.push({ id: 'trechos', kind: 'auto', ok: !diskChecks.some((c) => c.id.startsWith('trecho:')), detail: `citações conferidas em ${texts.size} texto(s)` });

// 3. Gates pedidos.
const gates = gateArg === 'all' ? GATE_IDS.filter((g) => g !== 'G5-simulation' || artifacts.scenario_runs) : [gateArg as GateId];
const rows: (Check & { gate: string })[] = [
  ...schemaChecks.map((c) => ({ ...c, gate: 'schema' })),
  ...diskChecks.map((c) => ({ ...c, gate: 'disco' })),
  ...gates.flatMap((g) => evaluateGate(g, artifacts).checks.map((c) => ({ ...c, gate: g }))),
  ...(gateArg === 'all' ? evaluateHandoffs(artifacts).map((c) => ({ ...c, gate: 'handoff' })) : []),
];

const mark = (ok: boolean) => (ok ? 'OK   ' : 'FALHA');
for (const r of rows) console.log(`${mark(r.ok)} ${r.gate.padEnd(14)} ${r.kind.padEnd(6)} ${r.id.padEnd(52)} ${r.detail}`);
const failed = rows.filter((r) => !r.ok).length;
console.log(`\n${rows.length - failed}/${rows.length} checks passaram · ${failed ? 'BLOQUEADO' : 'LIBERADO'}`);
process.exit(failed ? 1 : 0);
