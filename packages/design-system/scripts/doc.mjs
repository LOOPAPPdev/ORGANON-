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
  for (const f of readdirSync(join(ROOT, 'brand')).filter((f) => !f.endsWith('.md')).sort()) L.push(`| \`brand/${f}\` | ${f.endsWith('.svg') ? '**Logo oficial** (vetor)' : f.includes('wordmark') ? 'Raster do Canva; logo da empresa no Odoo' : f === 'scripts' ? 'Gerador do vetor' : 'Ícone de app / favicon'} |`);
  L.push('', 'O logo é **só o escrito** ÓRGANON, com a letra própria da marca, em SVG de uma cor (`--color-brand-wordmark`, clareia no tema escuro). Componente: `<Logo size="sm|md|lg|xl" />` (`@organon/ui`), alturas `--logo-h-*`. O ícone quadrado serve só para app e favicon.', '');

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
  L.push('## 6. App Shell (diretriz Apple HIG + Microsoft Fluent)', '');
  L.push('Especificação completa: `docs/design-system/app-shell.md`. Tokens: `tokens/shell.json`. Implementação: `AppShell` em `@organon/ui`.', '');
  L.push('```text', '+---------------------------------------------------------------+', '| Toolbar (--shell-toolbar-h 52 · 56 no toque)  [≡] título  [◫]  |', '+----+-------------+----------------------------+----------------+', '|Rail| Sidebar     | Main Canvas (1fr)          | Inspector      |', '| 56 | 260 (200–320)| mín. 480                  | 300 (240–360)  |', '+----+-------------+----------------------------+----------------+', '```', '');
  L.push('| Breakpoint | Sidebar | Inspector | Navegação |', '|---|---|---|---|');
  L.push('| `xl` ≥ 1280 | fixa | fixo | sidebar (rail opcional) |', '| `lg` 1024–1279 | fixa | overlay (sheet) | sidebar |', '| `md` 768–1023 | overlay (drawer) | overlay (sheet) | toolbar + drawer |', '| `sm` < 768 | sheet "Mais" | bottom sheet | **tab bar** (4 + "Mais") |', '');
  L.push('Movimento: painel 220 ms `--ease-panel`; overlay 260 ms `--ease-overlay`, scrim com blur 8 px e opacidade 0,35; segmented 180 ms; disclosure 200 ms (chevron 90° em 180 ms). Com Reduce Motion, tudo vira cross-fade de 120 ms.', '');
  L.push('## 7. Grid, proporções, densidade e tipografia (GRID-1)', '');
  L.push('Especificação completa, com as 30 seções: `docs/design-system/ui-spec.md`. Primitivas: `Grid`, `Col`, `MasterDetail`, `Measure`, `Diagram`.', '');
  L.push('| Breakpoint | Colunas | Gutter | Margem | Largura máx. |', '|---|---|---|---|---|');
  L.push('| `xl` ≥ 1280 | 12 | 24 | 32 | 1440, centralizado |', '| `lg` 1024–1279 | 12 | 20 | 24 | fluida |', '| `md` 768–1023 | 8 | 16 | 20 | fluida |', '| `sm` < 768 | 4 | 12 | 16 | fluida |', '');
  L.push('```text', '1440 = sidebar 260 | canvas 880 | inspector 300        (≈ 20 : 58 : 22)', 'KPI      [ 3 ][ 3 ][ 3 ][ 3 ]     gráfico + resumo  [    8    ][  4 ]', 'painéis  [    6   ][   6    ]     tabela, timeline  [      12       ]', 'raio interno = raio externo − padding', '```', '');
  L.push('| Elemento | Raio | Padding |', '|---|---|---|', '| Modal, sheet | 16 | 24 |', '| Card | 12 | 20 · compacta 16 |', '| Botão, input, segmented | 8 ou pílula | 8 × 12 |', '| Item da sidebar | 8 | 6 × 12 |', '| Tooltip, tag | 6 | 4 × 8 |', '');
  L.push('| Papel | Utilitária | Medida |', '|---|---|---|', '| H1 | `text-page` | 24 / 600 / 1,25 |', '| H2 | `text-title` | 18 / 600 / 1,33 |', '| H3 | `text-cta` | 14 / 600 / 1,4 |', '| Corpo | `text-body` | 14 / 400 / 1,5 (16 no toque) |', '| Rótulo | `text-label` | 13 / 500 / 1,38 |', '| Legenda | `text-caption` | 12 / 400 / 1,33 |', '');
  L.push('Densidade: Confortável = linha 48, padding 20, gap 24. Compacta (`data-density="compact"`) = linha 36, padding 16, gap 16. Camadas: nav 10 · dropdown 20 · sheet 30 · modal 40 · toast 50 · tooltip 60.', '');
  L.push('Diagramas: plano e monocromático. Raiz cinza → módulos brancos em duas colunas → base com borda 1,5. Setas ↓ com respiro de 12; itens separados por `·`. Sem sombra e sem gradiente.', '');
  L.push('## 8. Pendências de decisão', '');
  L.push('| Id | Pergunta | Estado |', '|---|---|---|');
  L.push('| DS-ICON-1 | Paleta das ilustrações: kit (#2F55C9) ou azul da marca (#2965B0)? | **resolvido**: azul da marca (dono, 2026-12-22, "Corrija os 16") |');
  L.push('| DS-ICON-2 | Aprovar as 200 ilustrações (etapa 5 do kit) | **aprovado** pelo dono em 2026-12-22; as 5 redesenhadas por contraste, aprovadas em seguida ("Aprovar 5 ícones") |');
  L.push('| BRAND-1a | Nome da fonte do logo | **resolvido**: Copperplate Gothic LT Pro 31AB (lido no PDF do Canva) |');
  L.push('| BRAND-1b | Rampa `--viz-2..4` derivada do azul antigo | **resolvido**: derivada do azul da marca (80/50/25 %) |');
  L.push('| SHELL-1 | Aprovar os tokens de `shell.json` (diretriz do dono) | **aprovado** pelo dono em 2026-12-22 ("Aprovar 61 tokens") |');
  L.push('| GRID-1 | Aprovar grid, densidade, tipografia, raios, camadas e tokens semânticos (adendo do dono) | **aprovado** pelo dono em 2026-12-22 ("aprovo") |');
  L.push('| TOKENS-1 | Aprovar os tokens `proposto` usados em produção (auditoria C7) | **aprovado** pelo dono em 2026-12-22 ("Aprovar 61 tokens"); registro em `docs/design-system/audits/2026-12-22-tokens-para-aprovar.md` |');
  L.push('');
  return L.join('\n');
}
