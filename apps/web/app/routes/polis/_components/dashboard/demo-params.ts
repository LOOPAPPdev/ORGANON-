/** Velocidades aceitas em `?speed=` (SOT DashboardPage). Outro valor → velocidade padrão do YAML. */
export const SPEEDS = [0.5, 1, 2, 4] as const;

/** Parâmetros de demonstração da query string: `?speed=` e `?falha=a,b` (simula erro + retry). */
export function parseDemoParams(params: URLSearchParams): { speed?: number; falhas: string[] } {
  const sp = Number(params.get('speed'));
  const speed = (SPEEDS as readonly number[]).includes(sp) ? sp : undefined;
  const falhas = params.get('falha')?.split(',').filter(Boolean) ?? [];
  return { speed, falhas };
}
