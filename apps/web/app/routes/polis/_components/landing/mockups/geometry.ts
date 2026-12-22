import { viz } from '@organon/design-system/tokens';

/**
 * Geometria interna dos mockups (tamanhos de design fixos, em px de design).
 * Única exceção à regra "tokens, nunca valores" (Guidelines §0 regra 4).
 */
export const G = {
  phone: { w: 300, h: 620, bezel: 10, radius: 44, island: { w: 92, h: 26 } },
  browser: { w: 720, h: 440, bar: 40 },
  wallet: { w: 268, h: 176 },
  tokenList: { w: 268, h: 176, row: 56 },
  activity: { w: 300, h: 192, row: 60 },
  chat: { w: 268, h: 300 },
  txApproval: { w: 268, h: 360 },
  vault: { w: 250, h: 320 },
  goals: { w: 220, h: 236 },
  ideas: { w: 260, h: 300 },
  stakingGoal: { w: 240, h: 120 },
  floatingStat: { w: 168, h: 92 },
  portfolio: { w: 280, h: 200, bars: 14 },
  trending: { w: 260, h: 150 },
  report: { w: 200, h: 220 },
  chainGrid: { w: 420, h: 420, tile: 52, cols: 6, rows: 6 },
  screen: { w: 230, h: 450, radius: 36 },
  scene: { w: 500, h: 474, zoom: 1.2 },
  /** Posições (x, y, w, h) de cada peça nas 6 cenas, em px de design 500×474. */
  scenes: {
    cloud: {
      screen: { x: 132, y: 12 },
      agent: { x: 96, y: 96, w: 206 },
      user: [{ x: 250, y: 154 }, { x: 262, y: 190 }],
      browser: { x: 92, y: 232, w: 210 },
      coins: [{ x: 372, y: 196, s: 18 }, { x: 394, y: 232, s: 13 }, { x: 376, y: 264, s: 22 }, { x: 402, y: 300, s: 15 }, { x: 378, y: 330, s: 19 }],
      stack: { x: 368, y: 356, w: 54, h: 66 },
      composer: { x: 104, y: 426, w: 268 },
    },
    personal: {
      back: { x: 272, y: 70, w: 190, h: 318 },
      backHead: 150,
      screen: { x: 108, y: 22, h: 420 },
      agent: { x: 80, y: 108, w: 206 },
      doc: { x: 74, y: 166, w: 222 },
      user: { x: 236, y: 342 },
      typing: { x: 124, y: 346 },
      composer: { x: 80, y: 392, w: 244, h: 44 },
      backBubbleW: 112,
    },
    control: {
      screen: { x: 150, y: 12 },
      agent: { x: 164, y: 100, w: 204 },
      approval: { x: 86, y: 160, w: 236 },
    },
    trust: { card: { w: 244 } },
    goals: { list: { x: 54, y: 132, w: 176 }, ideas: { x: 212, y: 84, w: 232 } },
  },
  /** Cenas de card de curso: capa pequena (card) e capa do módulo (cover). */
  course: {
    card: { w: 360, h: 220, zoom: 1.4 },
    cover: { w: 400, h: 250, zoom: 1.5 },
    channels: [{ x: 18, y: 22 }, { x: 60, y: 54 }, { x: 14, y: 86 }, { x: 70, y: 118 }, { x: 22, y: 150 }, { x: 64, y: 182 }],
    channelsList: { x: 178, y: 26, w: 160 },
    map: { x: 58, y: 34, w: 226 },
    mapNote: { x: 206, y: 20 },
    ideas: { x: 26, y: 8, w: 308 },
    ideasInput: { x: 46, y: 170, w: 268 },
    person: { x: 104, y: 22, w: 152, h: 236 },
    personHead: 116,
    personNotes: [{ x: 28, y: 50 }, { x: 214, y: 92 }, { x: 40, y: 142 }],
    docs: [{ x: 16, y: 48, w: 120, h: 158, r: -7 }, { x: 226, y: 48, w: 120, h: 158, r: 7 }, { x: 122, y: 26, w: 116, h: 172, r: 0 }],
    controls: { x: 70, y: 22, w: 220 },
    editor: { x: 38, y: 26, w: 260 },
    editorNote: { x: 178, y: 152, w: 158 },
    palette: { x: 48, y: 22, w: 264 },
    grid: { x: 40, y: 0, s: 0.67 },
    review: { x: 62, y: 28, w: 236 },
    visits: { x: 44, y: 28, w: 236 },
    visitsNote: { x: 206, y: 178 },
    chat: { screen: { x: 104, y: 34, h: 270 }, agent: { x: 58, y: 116, w: 208 }, user: [{ x: 226, y: 166 }, { x: 206, y: 204 }], typing: { x: 74, y: 178 } },
    project: { x: 34, y: 34, w: 332, h: 240, side: 118 },
    inbox: { x: 30, y: 26 },
    inboxNote: { x: 212, y: 200 },
  },
  nft: { w: 220, h: 280 },
  createVault: { w: 360, h: 220 },
  inbox: { w: 340, h: 200 },
  attestation: { w: 300, h: 160 },
  dashboard: { w: 720, h: 400, sidebar: 64 },
} as const;

/** Paleta interna das artes SVG geradas (formas abstratas): a rampa --viz-* lida dos tokens (sem hex local). */
export const ART = [viz[1], viz[2], viz[3], viz[4]] as const;
