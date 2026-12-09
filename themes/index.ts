import { emeraldHeritage } from './emerald-heritage';
import { ivoryMinimal } from './ivory-minimal';
import { midnightLuxe } from './midnight-luxe';
import { monochromeEditorial } from './monochrome-editorial';
import { oceanNavy } from './ocean-navy';
import { roseBlush } from './rose-blush';
import { royalMaroonGold } from './royal-maroon-gold';
import { saffronFestive } from './saffron-festive';
import type { ThemeColorTokens, ThemeDefinition, ThemeId } from './types';

export const THEMES: Record<ThemeId, ThemeDefinition> = {
  'royal-maroon-gold': royalMaroonGold,
  'ivory-minimal': ivoryMinimal,
  'midnight-luxe': midnightLuxe,
  'emerald-heritage': emeraldHeritage,
  'rose-blush': roseBlush,
  'saffron-festive': saffronFestive,
  'ocean-navy': oceanNavy,
  'monochrome-editorial': monochromeEditorial,
};

export const THEME_LIST: ThemeDefinition[] = [
  royalMaroonGold,
  ivoryMinimal,
  midnightLuxe,
  emeraldHeritage,
  roseBlush,
  saffronFestive,
  oceanNavy,
  monochromeEditorial,
];

export function isValidThemeId(value: string): value is ThemeId {
  return value in THEMES;
}

export function getThemeById(id?: string | null): ThemeDefinition {
  if (id && isValidThemeId(id)) {
    return THEMES[id];
  }
  return royalMaroonGold;
}

function serializeColorVars(tokens: ThemeColorTokens): string {
  return [
    `--background: ${tokens.background};`,
    `--surface: ${tokens.surface};`,
    `--surface-alt: ${tokens.surfaceAlt};`,
    `--foreground: ${tokens.foreground};`,
    `--muted: ${tokens.muted};`,
    `--border: ${tokens.border};`,
    `--primary: ${tokens.primary};`,
    `--primary-foreground: ${tokens.primaryForeground};`,
    `--accent: ${tokens.accent};`,
    `--success: ${tokens.success};`,
    `--warning: ${tokens.warning};`,
    `--danger: ${tokens.danger};`,
    `--ring: ${tokens.ring};`,
  ].join('\n  ');
}

function serializeStructuralVars(theme: ThemeDefinition): string {
  return [
    `--font-heading: ${theme.fonts.heading};`,
    `--font-body: ${theme.fonts.body};`,
    `--radius-sm: ${theme.radius.sm};`,
    `--radius-md: ${theme.radius.md};`,
    `--radius-lg: ${theme.radius.lg};`,
    `--radius-btn: ${theme.radius.button};`,
    `--shadow-card: ${theme.shadows.card};`,
    `--shadow-elevated: ${theme.shadows.elevated};`,
    `--btn-border-width: ${theme.buttonStyle.borderWidth};`,
    `--btn-letter-spacing: ${theme.buttonStyle.letterSpacing};`,
    `--btn-font-weight: ${theme.buttonStyle.fontWeight};`,
  ].join('\n  ');
}

export function buildThemeStylesheet(): string {
  const defaultBlock = `:root {\n  ${serializeColorVars(royalMaroonGold.light)}\n  ${serializeStructuralVars(royalMaroonGold)}\n}`;
  const themeBlocks = THEME_LIST.map((theme) => {
    const lightRule = `[data-theme="${theme.id}"] {\n  ${serializeColorVars(theme.light)}\n  ${serializeStructuralVars(theme)}\n}`;
    const darkRule = `.dark[data-theme="${theme.id}"], [data-theme="${theme.id}"].dark {\n  ${serializeColorVars(theme.dark)}\n  ${serializeStructuralVars(theme)}\n}`;
    return `${lightRule}\n${darkRule}`;
  });
  return [defaultBlock, ...themeBlocks].join('\n');
}

export type { ThemeColorTokens, ThemeDefinition, ThemeId } from './types';
