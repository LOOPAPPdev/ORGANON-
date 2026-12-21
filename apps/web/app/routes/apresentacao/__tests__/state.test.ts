import { describe, expect, it } from 'vitest';
import { checklist, effective, initState, parseMeasure, reducer } from '../prototype/state';

describe('prototype state', () => {
  it('POS > DURANTE > PRE', () => {
    const s = initState({ role: 'felipe', op: { meas: { pre: { v: 15, who: 'C', when: '' }, dur: { v: 18, who: 'J', when: '' }, pos: null } } });
    expect(effective(s.op)?.kind).toBe('dur');
  });
  it('validates measures', () => {
    expect(parseMeasure('14,5')).toBe(14.5);
    expect(parseMeasure('0')).toBeNull();
    expect(parseMeasure('x')).toBeNull();
  });
  it('only the owner role saves its measure; offline queues', () => {
    let s = initState({ role: 'joao', offline: true });
    s = reducer(s, { type: 'SAVE_MEASURE', kind: 'pre', value: 3 });
    expect(s.op.meas.pre?.v).toBe(15);
    s = reducer(s, { type: 'SAVE_MEASURE', kind: 'dur', value: 18 });
    expect(s.queue).toHaveLength(1);
    expect(s.toast).toMatch(/Pendente de envio/);
    s = reducer(s, { type: 'SET_OFFLINE', offline: false });
    expect(s.toast).toBe('Sinal voltou. Enviado 1 de 1.');
  });
  it('closes only with a full checklist (S16 → S17), then read-only', () => {
    let s = initState({ role: 'felipe', screen: 'fechar' });
    expect(checklist(s.op).every((c) => c.ok)).toBe(false);
    s = reducer(s, { type: 'SUBMIT' });
    expect(s.op.protocol).toBeNull();
    s = initState({ role: 'felipe', op: { done: 15, meas: { pre: null, dur: null, pos: { v: 19, who: 'M', when: '' } }, docs: { D1: 'validado', D2: 'validado', D3: 'validado', D4: 'validado' } } });
    s = reducer(reducer(s, { type: 'SUBMIT' }), { type: 'CLOSE' });
    expect(s.op.closed).toBe(true);
    expect(reducer(s, { type: 'ATTACH', doc: 'D1' }).op.docs.D1).toBe('validado');
  });
});
