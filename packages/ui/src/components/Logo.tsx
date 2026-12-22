import lockupBlue from '@organon/design-system/brand/organon-lockup-blue.svg';
import lockupBlack from '@organon/design-system/brand/organon-lockup-black.svg';
import symbolBlue from '@organon/design-system/brand/organon-symbol-blue.svg';
import symbolBlack from '@organon/design-system/brand/organon-symbol-black.svg';
import wordmark from '@organon/design-system/brand/organon-wordmark.png';
import { cn } from '../lib/cn';

/** Marca ÓRGANON (BRAND-1). Ativos únicos em @organon/design-system/brand (SVG vetorizado; o wordmark segue em PNG). */
export const LOGO_SOURCES = {
  lockup: { blue: lockupBlue, black: lockupBlack },
  symbol: { blue: symbolBlue, black: symbolBlack },
  wordmark: { blue: wordmark, black: wordmark },
} as const;

/** Proporção (largura/altura) dos recortes, para reservar o espaço e evitar salto de layout. */
const RATIO = { lockup: 1745 / 338, symbol: 296 / 239, wordmark: 870 / 190 } as const;

export type LogoVariant = keyof typeof LOGO_SOURCES;
export type LogoTone = 'blue' | 'black';

export type LogoProps = {
  variant?: LogoVariant;
  tone?: LogoTone;
  /** Classe de altura (ex.: h-8). A largura segue a proporção do ativo. */
  className?: string;
  /** Texto alternativo. Vazio = decorativo (quando o nome já está ao lado). */
  label?: string;
};

export function Logo({ variant = 'lockup', tone = 'blue', className, label = 'ÓRGANON' }: LogoProps) {
  return (
    <img
      src={LOGO_SOURCES[variant][tone]}
      alt={label}
      aria-hidden={label === '' ? true : undefined}
      decoding="async"
      className={cn('inline-block h-8 w-auto select-none', className)}
      style={{ aspectRatio: RATIO[variant] }}
      draggable={false}
    />
  );
}
