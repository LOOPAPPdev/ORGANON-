import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import {
  BarsViz, Iceberg, LinesViz, ListViz, MatrixViz, NetworkViz, RegionViz, VizTable, icebergGeometry, icebergMode,
  revealCount, validateNetwork, vizRows, type VizSpec,
} from '../src/charts';
import { VIZ } from './fixtures/viz-demo';

describe('Iceberg adaptativo (porte de iceberg-geometry.test.ts do SOT)', () => {
  it('modo pelo tamanho do card', () => {
    expect(icebergMode(200, 220)).toBe('mini');
    expect(icebergMode(320, 120)).toBe('mini');
    expect(icebergMode(320, 220)).toBe('side');
    expect(icebergMode(520, 260)).toBe('full');
  });
  it.each([[200, 180], [320, 220], [520, 300], [340, 420]])('formas dentro do card e faixas em ordem @%ix%i', (w, h) => {
    const g = icebergGeometry(w, h, 4);
    expect(g.bands).toHaveLength(3);
    const pts = [g.tip.poly, ...g.bands.map((b) => b.poly)].flat();
    for (const [x, y] of pts) { expect(x).toBeGreaterThanOrEqual(-0.01); expect(x).toBeLessThanOrEqual(w + 0.01); expect(y).toBeGreaterThanOrEqual(0); expect(y).toBeLessThanOrEqual(h + 0.01); }
    expect(Math.max(...g.tip.poly.map((p) => p[1]))).toBeLessThanOrEqual(g.waterY);
    g.bands.slice(1).forEach((b, i) => { const prev = g.bands[i]!; expect(b.cy).toBeGreaterThan(prev.cy); expect(b.xr - b.xl).toBeLessThan(prev.xr - prev.xl); });
    expect(g.bands.at(-1)!.poly).toHaveLength(3);
  });
  it('modo side reserva a direita para os rótulos', () => {
    const g = icebergGeometry(320, 220, 4);
    expect(g.box.x + g.box.w).toBeLessThanOrEqual(320 * 0.42 + 0.01);
  });
});

/** Porte de viz-fluxo-integro.test.ts: validador da skill cld-fluxo-integro sobre as redes do SOT. */
const nets = Object.entries(VIZ).filter((e): e is [string, Extract<VizSpec, { kind: 'network' }>] => e[1].kind === 'network');
const SIZES = [[300, 190], [440, 260], [340, 400]] as const;

describe('Fluxo Íntegro: geometria das redes', () => {
  it('há redes no fixture', () => expect(nets.length).toBeGreaterThan(3));
  it.each(nets.flatMap(([id, s]) => SIZES.map(([w, h]) => [id, w, h, s] as const)))('%s @%ix%i', (_id, w, h, s) => {
    expect(validateNetwork(s.nodes, s.edges, w, h)).toEqual([]);
  });
  it('no máximo um nó de resultado por diagrama', () => {
    for (const [, s] of nets) expect(s.nodes.filter((n) => n.outcome).length).toBeLessThanOrEqual(1);
  });
  it('o validador acusa nós sobrepostos', () => {
    const errs = validateNetwork([{ id: 'a', label: 'A', x: 50, y: 30 }, { id: 'b', label: 'B', x: 50, y: 30 }], [], 300, 200);
    expect(errs[0]).toMatch(/sobrepostos/);
  });
});

describe('componentes de viz (dados por props)', () => {
  it('revealCount', () => {
    expect(revealCount(5, 0)).toBe(0);
    expect(revealCount(5, 0.1)).toBe(1);
    expect(revealCount(5, 1)).toBe(5);
  });
  it('ListViz e BarsViz renderizam itens com nome acessível', () => {
    const list = Object.values(VIZ).find((s) => s.kind === 'list') as Extract<VizSpec, { kind: 'list' }>;
    render(<ListViz spec={list} label="Achados" />);
    expect(screen.getByRole('list', { name: 'Achados' }).children).toHaveLength(list.items.length);
    const bars = Object.values(VIZ).find((s) => s.kind === 'bars') as Extract<VizSpec, { kind: 'bars' }>;
    render(<BarsViz spec={bars} label="Barras" />);
    expect(screen.getByRole('figure', { name: 'Barras' })).toBeInTheDocument();
  });
  it('MatrixViz tem tabela com cabeçalhos', () => {
    const m = Object.values(VIZ).find((s) => s.kind === 'matrix') as Extract<VizSpec, { kind: 'matrix' }>;
    render(<MatrixViz spec={m} label="Matriz" />);
    expect(screen.getByRole('table', { name: 'Matriz' })).toBeInTheDocument();
    expect(screen.getAllByRole('rowheader')).toHaveLength(m.rows.length);
  });
  it('SVG viz montam sem erro no jsdom (tamanho 0 → sem svg)', () => {
    const net = nets[0]![1];
    const lines = Object.values(VIZ).find((s) => s.kind === 'lines') as Extract<VizSpec, { kind: 'lines' }>;
    const ice = Object.values(VIZ).find((s) => s.kind === 'iceberg') as Extract<VizSpec, { kind: 'iceberg' }>;
    render(<><NetworkViz spec={net} label="Rede" /><LinesViz spec={lines} label="Linhas" /><Iceberg spec={ice} label="Iceberg" /></>);
    expect(screen.getByRole('figure', { name: 'Iceberg' })).toBeInTheDocument();
  });
  it('RegionViz sem dados mostra mensagem; VizTable é alternativa textual', () => {
    render(<RegionViz spec={null} label="Ontologia" />);
    expect(screen.getByText('Sem dados para Ontologia')).toBeInTheDocument();
    const net = nets[0]![1];
    render(<VizTable spec={net} caption="Rede em tabela" />);
    expect(screen.getByRole('table', { name: 'Rede em tabela' })).toBeInTheDocument();
    expect(vizRows(net).rows).toHaveLength(net.edges.length);
  });
});
