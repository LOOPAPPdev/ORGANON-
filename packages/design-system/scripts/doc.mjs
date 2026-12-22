// @organon/design-system · TOKENS.md: inventário único para auditoria, gerado da fonte DTCG.
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, org, valueMap, resolveValue, parseColor, toHex } from './lib.mjs';
import { loadManifest, palette } from './illustrations.mjs';

const esc = (s) => String(s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
const show = (v) => (typeof v === 'string' ? v : JSON.stringify(v));

function resolved(map, path, type) {
  try {
    const v = resolveValue(map, path);
    if (type === 'color') { try { return toHex(parseColor(v)); } catch { return show(v); } }
    return show(v);
  } catch { return '—'; }
}

export function buildDoc(src, header) {
  const light = valueMap(src, 'light');
  const dark = valueMap(src, 'dark');
  const darkPaths = new Set(src.dark.map((e) => e.path));
  const all = src.entries;
  const levels = {};
  for (const e of all) levels[org(e.token).level] = (levels[org(e.token).level] ?? 0) + 1;
  const L = [];
  L.push('# ORGANON · Design tokens e sistema (inventário para auditoria)', '');
  L.push(`> ${header}`, '> Regerar: `pnpm --filter @organon/design-system build`. Conferir: `pnpm --filter @organon/design-system check`.', '');
  L.push('## 1. Visão geral', '');
  L.push('```text');
  L.push('tokens/*.json + themes/{light,dark,mobile}.json   (fonte DTCG, única)');
  L.push('        │  scripts/build.mjs');
  L.push('        ├─► src/generated/tokens.css        :root, [data-theme=dark], reduced-motion');
  L.push('        ├─► src/generated/theme.css         @theme inline (utilitárias Tailwind v4)');
  L.push('        ├─► src/generated/tokens.ts         espelho TS (d3, motion)');
  L.push('        ├─► src/generated/native.js         React Native (Expo)');
  L.push('        ├─► src/generated/illustrations.*   sprite + registro das ilustrações');
  L.push('        └─► TOKENS.md                       este arquivo');
  L.push('consumidores: @organon/ui · apps/web · apps/mobile · odoo-eop (sync-ds.mjs)');
  L.push('```', '');
  L.push('| Métrica | Valor |', '|---|---|');
  L.push(`| Tokens (base + claro + móvel) | ${all.length} |`);
  L.push(`| Sobrescritas do tema dark | ${src.dark.length} |`);
  L.push(`| Com variável CSS | ${all.filter((e) => org(e.token).css).length} |`);
  L.push(`| Com utilitária Tailwind | ${all.filter((e) => (org(e.token).tw ?? []).length).length} |`);
  for (const [k, n] of Object.entries(levels).sort()) L.push(`| Nível \`${k}\` | ${n} |`);
  L.push('', 'Níveis (ADR-0001): `observado` = medido no SOT · `derivado` = calculado de outro token · `proposto` = sugestão sem decisão · `aprovado` = decisão registrada de pessoa.', '');

  L.push('## 2. Tokens por arquivo', '');
  const groups = new Map();
  for (const e of all) { if (!groups.has(e.file)) groups.set(e.file, []); groups.get(e.file).push(e); }
  let n = 2;
  for (const [file, list] of groups) {
    L.push(`### 2.${n - 1} \`${file}\` (${list.length})`, '');
    L.push('| Token | CSS | Tailwind | Valor (fonte) | Claro | Escuro | Nível | Origem · decisão |', '|---|---|---|---|---|---|---|---|');
    for (const e of list) {
      const o = org(e.token);
      const t = e.token.$type;
      const d = darkPaths.has(e.path) ? resolved(dark, e.path, t) : (resolved(dark, e.path, t) !== resolved(light, e.path, t) ? resolved(dark, e.path, t) : '=');
      L.push(`| \`${e.path}\` | ${o.css ? `\`${o.css}\`` : '—'} | ${(o.tw ?? []).map((x) => `\`${x}\``).join(' ') || '—'} | \`${esc(show(e.token.$value))}\` | \`${esc(resolved(light, e.path, t))}\` | ${d === '=' ? '=' : `\`${esc(d)}\``} | ${o.level} | ${esc(o.source)}${o.decision ? ` · ${esc(o.decision)}` : ''} |`);
    }
    L.push('');
    n++;
  }

  L.push('## 3. Marca (BRAND-1, ADR-0005)', '');
  L.push('| Arquivo | Uso |', '|---|---|');
  for (const f of readdirSync(join(ROOT, 'brand')).filter((f) => !f.endsWith('.md')).sort()) L.push(`| \`brand/${f}\` | ${f.includes('lockup') ? 'Logo completo' : f.includes('symbol') ? 'Símbolo' : f.includes('wordmark') ? 'Palavra' : 'Ícone de app / favicon'} |`);
  L.push('', 'Componente: `<Logo variant="lockup|symbol|wordmark" tone="blue|black" />` (`@organon/ui`).', '');

  L.push('## 4. Ilustrações temáticas (cards e infográficos)', '');
  const items = loadManifest();
  const pal = palette(src);
  L.push(`Paleta fechada: ${[...pal].map(([hex, css]) => `\`${css}\` ${hex}`).join(' · ')}.`, '');
  const by = {};
  for (const i of items) { by[i.categoria] ??= { total: 0, svg: 0 }; by[i.categoria].total++; if (i.status !== 'pendente') by[i.categoria].svg++; }
  L.push('| Categoria | Com SVG | Total |', '|---|---|---|');
  for (const [c, v] of Object.entries(by).sort()) L.push(`| ${c} | ${v.svg} | ${v.total} |`);
  L.push(`| **Total** | **${items.filter((i) => i.status !== 'pendente').length}** | **${items.length}** |`, '');
  L.push('| Slug | Categoria | Status | Origem |', '|---|---|---|---|');
  for (const i of items.filter((i) => i.status !== 'pendente')) L.push(`| \`${i.slug}\` | ${i.categoria} | ${i.status} | ${i.origem} |`);
  L.push('', 'Lista completa dos 200 slugs: `illustrations/manifest.json`. Uso: `<Illustration name="agua-potavel" />` ou `<SemanticIcon name="…" variant="illustration" />` (`@organon/ui`).', '');

  L.push('## 5. Ícones de interface (roteamento semântico)', '');
  L.push('Os ícones de UI vêm de Lucide (ISC), escolhidos por chave semântica em `packages/ui/src/icons/semantic-icons.json`. O inventário completo está em `packages/ui/docs/Icons.md`.', '');
  L.push('## 6. Pendências de decisão', '');
  L.push('| Id | Pergunta | Estado |', '|---|---|---|');
  L.push('| DS-ICON-1 | Paleta das ilustrações: manter os valores sugeridos do kit (#2F55C9) ou alinhar ao azul da marca (#2965B0)? | pendente (pessoa) |');
  L.push('| DS-ICON-2 | Revisar e aprovar as 200 ilustrações, uma a uma (etapa 5 do kit); o agente não marca `aprovado` | pendente (pessoa) |');
  L.push('| BRAND-1a | Nome da fonte do logo (Canva só expõe o fontRef) | pendente |');
  L.push('| BRAND-1b | Rampa `--viz-2..4` ainda derivada do azul antigo | pendente |');
  L.push('');
  return L.join('\n');
}
