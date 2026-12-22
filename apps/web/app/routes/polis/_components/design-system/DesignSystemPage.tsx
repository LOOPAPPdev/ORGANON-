import { useEffect, useState, type ReactNode } from 'react';
import { Star } from 'lucide-react';
import {
  Accordion, AvatarStack, Button, Card, Chip, Container, Heading, IconTile, InlineGlyph, Input, ListRow, Logo, ScrollHint,
  Skeleton, Tabs, StatusPill, Text, type StatusState,
} from '@organon/ui';

import { FEATURE_SCENES, FEATURE_SCENE_NAMES, G, MockupStage, VideoPlayerMock } from '../landing/mockups';
import { Iceberg } from '@organon/ui/charts';
import { FoundationsDemo, PatternsDemo } from './FoundationsDemo';
import { IllustrationsCatalog, SemanticIconsCatalog } from './IconsCatalog';
import type { IcebergSpec } from '@organon/ui/charts';
import { VIZ } from '../dashboard/viz/data';
import { applyTheme, readTheme } from '../../../../lib/theme';

const ICEBERG_SPEC = VIZ['p01.iceberg'] as IcebergSpec;


/** Docs dos componentes: fonte única em @organon/ui (dono: ui-builder). Vazio até o ui publicar os docs. */
const docs = import.meta.glob('../../../../../../../packages/ui/docs/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

/** Marca ÓRGANON (BRAND-1, Canva DAHeZZXltuU): fonte em @organon/design-system/brand. */
const BRAND_COLORS = [
  ['--color-brand-canvas', 'fundo'], ['--color-brand-blue', 'azul'], ['--color-brand-black', 'preto'],
  ['--color-brand-on-blue', 'nome sobre azul'], ['--color-brand-on-black', 'nome sobre preto'], ['--color-brand-wordmark', 'nome solto'],
] as const;
const LOGOS = [['sm', 'Rodapé, barra compacta'], ['md', 'Toolbar'], ['lg', 'Login'], ['xl', 'Hero, capa']] as const;

const COLORS = [
  ['--color-bg', 'observado'], ['--color-text', 'observado'], ['--color-action', 'observado'], ['--color-text-muted', 'observado'],
  ['--color-field', 'observado'], ['--color-bg-dark', 'observado'], ['--color-action-soft', 'derivado'], ['--color-action-hover', 'derivado'],
  ['--color-border', 'derivado'], ['--viz-1', 'viz'], ['--viz-2', 'viz'], ['--viz-3', 'viz'], ['--viz-4', 'viz'], ['--viz-ink', 'viz'], ['--viz-gray', 'viz'],
] as const;

const STATES: StatusState[] = ['pendente', 'pronta', 'executando', 'concluida', 'bloqueada', 'erro'];

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-line py-10">
      <Heading level={2} size="h3" className="mb-6">{title}</Heading>
      {children}
    </section>
  );
}

/** Design System ORGANON (/design-system): marca, tokens, primitives com estados e docs. POLIS é subproduto. */
export function DesignSystemPage() {
  const [tab, setTab] = useState<'a' | 'b' | 'c'>('a');
  const [dark, setDark] = useState(false);
  // O tema efetivo pode vir do sistema: o botão parte do que está na tela e muda o documento inteiro.
  useEffect(() => {
    const t = readTheme();
    setDark(t === 'system' ? (window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false) : t === 'dark');
  }, []);
  const toggleTheme = () => {
    applyTheme(dark ? 'light' : 'dark');
    setDark(!dark);
  };
  return (
    <div className="min-h-dvh bg-bg text-text">
      <Container className="py-12">
        <header className="flex flex-wrap items-center justify-between gap-4 pb-8">
          <div>
            <Logo size="lg" />
            <Heading level={1} size="h1" className="mt-4">Design System ORGANON</Heading>
            <p className="mt-2 text-muted">Marca, tokens, primitives e estados. Fonte: @organon/design-system · componentes: @organon/ui.</p>
          </div>
          <Button variant="secondary" onClick={toggleTheme}>{dark ? 'Tema claro' : 'Tema escuro'}</Button>
        </header>

        <Block title="Marca ÓRGANON">
          <div className="grid gap-6 lg:grid-cols-2">
            {LOGOS.map(([size, caption]) => (
              <figure key={size} id={`logo-${size}`} className="flex min-w-0 flex-col justify-between rounded-panel bg-bg p-6 ring-1 ring-line">
                <Logo size={size} />
                <figcaption className="mt-4 text-label text-muted"><code>{`<Logo size="${size}" />`}</code> · {caption}</figcaption>
              </figure>
            ))}
          </div>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {BRAND_COLORS.map(([v, use]) => (
              <li key={v} className="overflow-hidden rounded-panel border border-line">
                <span className="block h-16" style={{ background: `var(${v})` }} />
                <span className="block p-2 text-label"><code>{v}</code><br /><span className="text-muted">{use}</span></span>
              </li>
            ))}
          </ul>
        </Block>

        <Block title="Grid, densidade e diagramas"><FoundationsDemo /></Block>

        <Block title="Estados, dados e formulários"><PatternsDemo /></Block>

        <Block title="Ícones semânticos (interface)">
          <SemanticIconsCatalog />
        </Block>

        <Block title="Ilustrações temáticas (cards e infográficos)">
          <IllustrationsCatalog />
        </Block>

        <Block title="Cores">
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {COLORS.map(([v, lvl]) => (
              <li key={v} className="overflow-hidden rounded-panel border border-line">
                <span className="block h-16" style={{ background: `var(${v})` }} />
                <span className="block p-2 text-label"><code>{v}</code><br /><span className="text-muted">{lvl}</span></span>
              </li>
            ))}
          </ul>
        </Block>

        <Block title="Tipografia">
          <div className="flex flex-col gap-3">
            <p className="text-display">Display</p>
            <p className="text-page font-[var(--weight-heading)]">Título de página · 24/30 · 600</p>
            <p className="text-title font-[var(--weight-heading)]">Título de seção · 18/24 · 600</p>
            <p className="text-cta font-[var(--weight-heading)]">Título de card · 14/20 · 600</p>
            <p className="max-w-[var(--measure)] text-body">Corpo · 14/21 · 400 (16 com toque). Linhas de até 75 caracteres, para a leitura não cansar.</p>
            <p className="text-label font-[var(--weight-title)]">Rótulo de interface · 13/18 · 500</p>
            <p className="text-caption text-muted">Legenda · 12/16 · 400</p>
            <p className="font-mono text-cta">Código · JetBrains Mono · 0O 1lI</p>
          </div>
        </Block>

        <Block title="Button">
          <div className="flex flex-wrap items-center gap-3">
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="outline">Outline</Button>
            <Button loading>Loading</Button>
            <Button disabled>Disabled</Button>
            <Button size="sm">Small</Button>
            <Button size="lg">Large</Button>
          </div>
        </Block>

        <Block title="StatusPill (CLAUDE.md §4.3)">
          <div className="flex flex-wrap gap-2">{STATES.map((s) => <StatusPill key={s} state={s} label={s} />)}</div>
        </Block>

        <Block title="Field / Input">
          <div className="grid max-w-xl gap-4">
            <Input label="Default" placeholder="Placeholder" />
            <Input label="Com hint" hint="Texto auxiliar curto." />
            <Input label="Com erro" error="Mensagem de erro com ícone." defaultValue="valor" />
            <Input label="Desabilitado" disabled placeholder="Indisponível" />
          </div>
        </Block>

        <Block title="Chip · IconTile · Avatar · Glyph · ScrollHint · Skeleton">
          <div className="flex flex-wrap items-center gap-4">
            <Chip>Neutral</Chip><Chip tone="action">Action</Chip><Chip tone="field">Field</Chip>
            <IconTile icon={Star} /><IconTile icon={Star} size={56} tint="viz4" />
            <AvatarStack items={['LM', 'IP', 'DS', 'AC', 'EL', 'SD']} />
            <span className="text-h3">Aa<InlineGlyph glyph="orb" /><InlineGlyph glyph="spark" tint="soft" /></span>
            <ScrollHint href="#" label="Learn more" />
          </div>
          <div className="mt-6 grid max-w-sm gap-2"><Skeleton /><Skeleton className="w-2/3" /><Skeleton shape="block" className="h-20" /></div>
        </Block>

        <Block title="Tabs (SegmentedControl) · Accordion · ListRow · Card">
          <Tabs
            idBase="ds-exemplo"
            label="Exemplo"
            value={tab}
            onChange={setTab}
            panelClassName="text-cta text-muted"
            items={[
              { id: 'a', label: 'Um', content: 'Painel da aba Um.' },
              { id: 'b', label: 'Dois', content: 'Painel da aba Dois.' },
              { id: 'c', label: 'Três', content: 'Painel da aba Três.' },
            ]}
          />
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <Accordion items={[{ q: 'Pergunta de exemplo?', a: 'Resposta curta e direta.' }, { q: 'Outra pergunta?', a: 'Mais uma resposta.' }]} />
            <ul className="border-t border-line"><li><ListRow icon={Star} title="Título do item" desc="Descrição muted em até duas linhas." href="#" /></li></ul>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-5">
            {(['outline', 'muted', 'soft', 'panel', 'elevated'] as const).map((t) => <Card key={t} tone={t} className="p-5"><Text tone="default">{t}</Text></Card>)}
          </div>
        </Block>

        <Block title={`Mockups web3 (${FEATURE_SCENES.length + 1})`}>
          <p className="mb-6 max-w-2xl text-muted">Cada cena dos FeatureRows isolada, no fundo da linha onde aparece (par = bg, ímpar = subtle). Design 500×474, zoom 1.2.</p>
          <div className="grid gap-6 lg:grid-cols-2">
            {FEATURE_SCENES.map((Scene, i) => (
              <figure key={FEATURE_SCENE_NAMES[i]} id={`mock-${FEATURE_SCENE_NAMES[i]}`} className={`rounded-media p-6 ring-1 ring-line ${i % 2 === 0 ? 'bg-bg' : 'bg-bg-subtle'}`}>
                <MockupStage zoom={G.scene.zoom} designW={G.scene.w} designH={G.scene.h} srLabel={FEATURE_SCENE_NAMES[i] ?? ""}>
                  <Scene />
                </MockupStage>
                <figcaption className="mt-4 text-label text-muted"><code>{FEATURE_SCENE_NAMES[i]}</code> · FeatureRow {i + 1}</figcaption>
              </figure>
            ))}
            <figure id="mock-VideoPlayerMock" className="rounded-media bg-bg p-6 ring-1 ring-line">
              <VideoPlayerMock />
              <figcaption className="mt-4 text-label text-muted"><code>VideoPlayerMock</code> · VideoCard</figcaption>
            </figure>
          </div>
        </Block>

        <Block title="Iceberg adaptativo (mini · side · full)">
          <div className="flex flex-wrap items-start gap-6">
            {([[220, 180], [320, 220], [520, 280]] as const).map(([w, h]) => (
              <figure key={w} id={`iceberg-${w}`} className="rounded-panel bg-surface p-4 ring-1 ring-line" style={{ width: w + 32 }}>
                <div style={{ height: h }}>
                  <Iceberg spec={ICEBERG_SPEC} fraction={1} label={`Iceberg ${w}px`} />
                </div>
                <figcaption className="mt-3 text-label text-muted">{`${w}×${h}px`}</figcaption>
              </figure>
            ))}
          </div>
        </Block>

        <Block title={`Docs (${Object.keys(docs).length})`}>
          <div className="grid gap-4 lg:grid-cols-2">
            {Object.entries(docs).map(([path, md]) => (
              <details key={path} className="rounded-panel border border-line bg-surface p-4">
                <summary className="cursor-pointer font-[var(--weight-title)]">{path.split('/').pop()}</summary>
                <pre className="mt-3 whitespace-pre-wrap text-label text-muted">{md}</pre>
              </details>
            ))}
          </div>
        </Block>
      </Container>
    </div>
  );
}
