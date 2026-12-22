#!/usr/bin/env node
// @organon/ui · roteamento semântico de ícones.
// Fonte: src/icons/semantic-icons.json. Saídas: src/icons/generated.ts e docs/Icons.md.
// Uso: node scripts/icons.mjs [--check]
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const lucide = new Set(Object.keys(require('lucide-react')));
const src = JSON.parse(readFileSync(join(ROOT, 'src/icons/semantic-icons.json'), 'utf8'));
const manifestPath = require.resolve('@organon/design-system/illustrations/manifest.json');
const illus = new Map(JSON.parse(readFileSync(manifestPath, 'utf8')).items.map((i) => [i.slug, i]));
const HEADER = 'GERADO por packages/ui/scripts/icons.mjs a partir de src/icons/semantic-icons.json. Não edite: altere o JSON e rode o script.';

const errors = [];
const entries = [];
for (const [group, g] of Object.entries(src.grupos)) for (const [key, it] of Object.entries(g.itens)) {
  const name = `${group}.${key}`;
  if (!/^[a-z0-9-]+\.[a-z0-9-]+$/.test(name)) errors.push(`${name}: chave fora do padrão grupo.significado (a-z, 0-9, -)`);
  if (!lucide.has(it.lucide)) errors.push(`${name}: Lucide "${it.lucide}" não existe`);
  if (it.ilustracao && !illus.has(it.ilustracao)) errors.push(`${name}: ilustração "${it.ilustracao}" fora do manifest`);
  entries.push({ name, group, fonte: g.fonte, ...it });
}
const cats = Object.entries(src.categorias);
for (const [c, l] of cats) if (!lucide.has(l)) errors.push(`categoria ${c}: Lucide "${l}" não existe`);
for (const c of new Set([...illus.values()].map((i) => i.categoria))) if (!src.categorias[c]) errors.push(`categoria "${c}" do manifest sem ícone de fallback`);
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }

const imports = [...new Set([...entries.map((e) => e.lucide), ...cats.map(([, l]) => l)])].sort();
const q = JSON.stringify;
const ts = `// ${HEADER}
import type { LucideIcon } from 'lucide-react';
import { ${imports.join(', ')} } from 'lucide-react';
import type { IllustrationSlug } from '@organon/design-system/illustrations';

export interface SemanticIconEntry {
  readonly label: string;
  readonly group: string;
  readonly icon: LucideIcon;
  readonly illustration?: IllustrationSlug;
}

export const SEMANTIC_ICONS = {
${entries.map((e) => `  ${q(e.name)}: { label: ${q(e.rotulo)}, group: ${q(e.group)}, icon: ${e.lucide}${e.ilustracao ? `, illustration: ${q(e.ilustracao)}` : ''} },`).join('\n')}
} as const satisfies Record<string, SemanticIconEntry>;

export type SemanticIconName = keyof typeof SEMANTIC_ICONS;

/** Ícone de interface por categoria de ilustração (fallback quando o SVG ainda está pendente). */
export const CATEGORY_ICONS: Readonly<Record<string, LucideIcon>> = {
${cats.map(([c, l]) => `  ${q(c)}: ${l},`).join('\n')}
};
`;

const groups = Object.entries(src.grupos);
const md = [`# Ícones semânticos ORGANON`, '', `> ${HEADER}`, '',
  '```text',
  'chave semântica ──► resolveIcon("saude.vacina")',
  '   │                    ├─ variant="ui"            → Lucide <Syringe/>        (interface, botões, listas)',
  '   │                    └─ variant="illustration"  → <Illustration/> do kit   (cards, infográficos)',
  '   │                                                  └─ SVG pendente → Lucide da categoria em tile',
  '   └─ fonte: src/icons/semantic-icons.json  ·  gerado: src/icons/generated.ts',
  '```', '',
  '## Uso', '',
  '```tsx',
  "import { SemanticIcon, Illustration, resolveIcon } from '@organon/ui';",
  '',
  '<SemanticIcon name="saude.vacina" />                          // interface, role="img", rótulo do registro',
  '<SemanticIcon name="lugares.escola" variant="illustration" /> // card/infográfico',
  '<SemanticIcon name="status.sucesso" decorative />             // ao lado de texto que já diz o mesmo',
  '<Illustration name="agua-potavel" size="lg" />                 // direto pelo slug do kit',
  '```', '',
  '## Regras', '',
  '- MUST usar a chave semântica, não o nome do Lucide, em telas de produto.',
  '- MUST NOT copiar arte de terceiros. As capturas de ICON_COMPONENTS servem só como inventário de significados.',
  '- WHEN o ícone informa algo, THEN ele tem rótulo (role="img"). WHEN está ao lado de texto igual, THEN `decorative`.',
  '- WHEN falta um significado, THEN acrescente no JSON e rode `node scripts/icons.mjs`.', '',
  `## Inventário (${entries.length} chaves, ${groups.length} grupos)`, ''];
for (const [group, g] of groups) {
  md.push(`### ${group} (${Object.keys(g.itens).length}) · fonte: ${g.fonte}`, '', '| Chave | Rótulo | Lucide | Ilustração |', '|---|---|---|---|');
  for (const [k, it] of Object.entries(g.itens)) md.push(`| \`${group}.${k}\` | ${it.rotulo} | \`${it.lucide}\` | ${it.ilustracao ? `\`${it.ilustracao}\` (${illus.get(it.ilustracao).status})` : '—'} |`);
  md.push('');
}
md.push(`## Fallback por categoria do kit (${cats.length})`, '', '| Categoria | Lucide |', '|---|---|', ...cats.map(([c, l]) => `| ${c} | \`${l}\` |`), '');

const out = { 'src/icons/generated.ts': ts, 'docs/Icons.md': md.join('\n') };
if (process.argv.includes('--check')) {
  const stale = Object.entries(out).filter(([f, c]) => !existsSync(join(ROOT, f)) || readFileSync(join(ROOT, f), 'utf8') !== c).map(([f]) => f);
  if (stale.length) { console.error(`icons --check: desatualizado: ${stale.join(', ')}. Rode: node scripts/icons.mjs`); process.exit(1); }
  console.log(`icons --check: ok (${entries.length} chaves)`);
} else {
  for (const [f, c] of Object.entries(out)) writeFileSync(join(ROOT, f), c);
  console.log(`icons: ${entries.length} chaves, ${imports.length} ícones Lucide → ${Object.keys(out).join(', ')}`);
}
