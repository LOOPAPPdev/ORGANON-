import { useMemo, useState } from 'react';
import { ILLUSTRATIONS, Illustration, Input, SEMANTIC_ICONS, SemanticIcon, Text, type IllustrationSlug, type SemanticIconName } from '@organon/ui';

const ILLUS = Object.entries(ILLUSTRATIONS) as [IllustrationSlug, (typeof ILLUSTRATIONS)[IllustrationSlug]][];
const ICONS = Object.entries(SEMANTIC_ICONS) as [SemanticIconName, (typeof SEMANTIC_ICONS)[SemanticIconName]][];
const match = (q: string, ...xs: string[]) => !q || xs.some((x) => x.toLowerCase().includes(q));

/** Ilustrações do kit (cards e infográficos): SVG em rascunho ou fallback da categoria. */
export function IllustrationsCatalog() {
  const [q, setQ] = useState('');
  const k = q.trim().toLowerCase();
  const list = useMemo(() => ILLUS.filter(([s, m]) => match(k, s, m.alt, m.categoria, m.status)), [k]);
  const built = ILLUS.filter(([, m]) => m.status !== 'pendente').length;
  return (
    <div>
      <Text tone="muted" className="mb-4">
        {`${built} de ${ILLUS.length} com SVG (${ILLUS.filter(([, m]) => m.status === 'aprovado').length} aprovadas). Slug sem SVG mostraria o ícone da categoria. Fonte: @organon/design-system/illustrations.`}
      </Text>
      <Input label="Filtrar ilustrações" placeholder="Filtrar por slug, alt, categoria ou status" value={q} onChange={(e) => setQ(e.target.value)} className="mb-6 max-w-md" />
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {list.map(([slug, m]) => (
          <li key={slug} className="flex flex-col items-center gap-2 rounded-panel border border-line bg-surface p-3 text-center">
            <Illustration name={slug} size="md" />
            <code className="text-label break-all">{slug}</code>
            <span className="text-label text-muted">{m.categoria} · {m.status}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Ícones de interface por chave semântica (Lucide). */
export function SemanticIconsCatalog() {
  const [q, setQ] = useState('');
  const k = q.trim().toLowerCase();
  const groups = useMemo(() => {
    const g = new Map<string, [SemanticIconName, string, boolean][]>();
    for (const [name, e] of ICONS) {
      if (!match(k, name, e.label)) continue;
      if (!g.has(e.group)) g.set(e.group, []);
      g.get(e.group)!.push([name, e.label, 'illustration' in e]);
    }
    return [...g];
  }, [k]);
  return (
    <div>
      <Text tone="muted" className="mb-4">
        {`${ICONS.length} chaves em grupo.significado. Uso: <SemanticIcon name="saude.vacina" />. ● = tem ilustração ligada.`}
      </Text>
      <Input label="Filtrar ícones" placeholder="Filtrar por chave ou rótulo" value={q} onChange={(e) => setQ(e.target.value)} className="mb-6 max-w-md" />
      {groups.map(([group, items]) => (
        <section key={group} className="mb-8">
          <h3 className="mb-3 text-cta font-[var(--weight-title)]">{group} ({items.length})</h3>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
            {items.map(([name, label, hasIllus]) => (
              <li key={name} className="flex items-center gap-2 rounded-field bg-field p-2">
                <SemanticIcon name={name} decorative />
                <span className="min-w-0">
                  <span className="block truncate text-label">{label}{hasIllus ? ' ●' : ''}</span>
                  <code className="block truncate text-label text-muted">{name}</code>
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
