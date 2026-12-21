import axe from 'axe-core';

/** Roda axe-core no jsdom; retorna as violações sérias/críticas (contraste fica para o e2e, sem CSS real). */
export async function axeViolations(root: Element = document.body) {
  const r = await axe.run(root, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } });
  return r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.help}`);
}
