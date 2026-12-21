import { describe, expect, it } from 'vitest';
import { parseDemoParams } from '../_components/dashboard/demo-params';

describe('parâmetros de demo (?speed, ?falha)', () => {
  it('aceita só as velocidades do SOT', () => {
    expect(parseDemoParams(new URLSearchParams('speed=2')).speed).toBe(2);
    expect(parseDemoParams(new URLSearchParams('speed=0.5')).speed).toBe(0.5);
    expect(parseDemoParams(new URLSearchParams('speed=3')).speed).toBeUndefined();
    expect(parseDemoParams(new URLSearchParams('')).speed).toBeUndefined();
  });
  it('falha aceita lista separada por vírgula', () => {
    expect(parseDemoParams(new URLSearchParams('falha=p01.iceberg,p01.ontologia')).falhas).toEqual(['p01.iceberg', 'p01.ontologia']);
    expect(parseDemoParams(new URLSearchParams('falha=')).falhas).toEqual([]);
  });
});
