#!/usr/bin/env node
// Guard do ADR-0001: apps/ e packages/ não importam código legado nem bases visuais excluídas.
// - legacy/** é referência de migração (ABAP e ADMIN_POLIS com histórico), nunca dependência.
// - POLIS site (Starlink, @polis/*) está fora do ORGANON.
// - O ui, o design system e os componentes do ABAP estão fora: as telas são refeitas com o SOT.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, resolve, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SKIP = new Set(['node_modules', 'dist', '.next', '.turbo', '.expo', '.git', 'build', '.react-router', '.wrangler']);
const EXT = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.css', '.json']);
const RULES = [
  { re: /["'`][^"'`]*\blegacy\//, why: 'importa de legacy/ (use packages/*)' },
  { re: /["']@polis\//, why: 'POLIS site (Starlink) está fora do ORGANON' },
  { re: /["']@abap\//, why: 'pacotes do ABAP não são dependência; migre para packages/*' },
  { re: /["']@fontsource(-variable)?\/dm-(sans|mono)/, why: 'tipografia do DS do ABAP está fora (ADR-0001)' },
];
const ALLOW = new Set(['packages/cleansea-tokens/build.mjs', 'scripts/legacy-guard.mjs']); // transitório, registrado no BUILD-PLAN

function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const n of readdirSync(dir)) {
    if (SKIP.has(n)) continue;
    const p = join(dir, n);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (EXT.has(extname(n)) && n !== 'package-lock.json' && n !== 'pnpm-lock.yaml') out.push(p);
  }
  return out;
}

const hits = [];
for (const base of ['apps', 'packages']) {
  for (const f of walk(join(root, base))) {
    const r = relative(root, f);
    if (ALLOW.has(r)) continue;
    readFileSync(f, 'utf8').split('\n').forEach((line, i) => {
      for (const rule of RULES) if (rule.re.test(line)) hits.push(`${r}:${i + 1}  ${rule.why}`);
    });
  }
}
if (hits.length) {
  console.error(`legacy-guard: ${hits.length} violação(ões)\n` + hits.join('\n'));
  process.exit(1);
}
console.log('legacy-guard: ok (0 importações de legacy/, @polis, @abap ou DS do ABAP)');
