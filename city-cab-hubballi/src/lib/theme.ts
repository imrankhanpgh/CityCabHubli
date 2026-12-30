import type { ThemeSettings } from '../types';

/**
 * Convert a 6-digit hex color to RGB components.
 */
function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const match = /^#([0-9a-fA-F]{6})$/.exec(hex.trim());
  if (!match) return null;
  const num = parseInt(match[1], 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

/**
 * Blend two hex colors by ratio (0 = colorA, 1 = colorB).
 */
function mixHex(colorA: string, colorB: string, ratio: number): string {
  const a = hexToRgb(colorA);
  const b = hexToRgb(colorB);
  if (!a || !b) return colorA;
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  const r = clamp(a.r + (b.r - a.r) * ratio);
  const g = clamp(a.g + (b.g - a.g) * ratio);
  const bl = clamp(a.b + (b.b - a.b) * ratio);
  return `#${((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1)}`;
}

const LOADED_FONTS = new Set<string>(['Playfair Display', 'Plus Jakarta Sans']);

function ensureGoogleFontLoaded(fontName: string): void {
  if (LOADED_FONTS.has(fontName)) return;
  const family = encodeURIComponent(fontName).replace(/%20/g, '+');
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?family=${family}:wght@400;500;600;700&display=swap`;
  document.head.appendChild(link);
  LOADED_FONTS.add(fontName);
}

/**
 * Apply ThemeSettings dynamically to :root CSS custom properties so updates
 * made in the Admin Panel reflect instantly across every page without reload.
 */
export function applyThemeToDocument(theme: ThemeSettings): void {
  ensureGoogleFontLoaded(theme.headingFont);
  ensureGoogleFontLoaded(theme.bodyFont);

  const root = document.documentElement;
  root.style.setProperty('--brand-primary', theme.primary);
  root.style.setProperty('--brand-secondary', theme.secondary);
  root.style.setProperty('--brand-accent', theme.accent);
  root.style.setProperty('--brand-gold', theme.gold);
  root.style.setProperty('--brand-bg', theme.background);
  root.style.setProperty('--brand-surface', theme.surface);
  root.style.setProperty('--brand-text', theme.text);

  // Derive subtle harmonious surface tints, hairline border, and muted ink
  root.style.setProperty(
    '--brand-surface-soft',
    mixHex(theme.background, theme.gold, 0.075),
  );
  root.style.setProperty(
    '--brand-border',
    mixHex(theme.background, theme.text, 0.14),
  );
  root.style.setProperty(
    '--brand-muted',
    mixHex(theme.text, theme.background, 0.36),
  );

  const headingFallback =
    theme.headingFont === 'Bricolage Grotesque' || theme.headingFont === 'Outfit'
      ? 'system-ui, sans-serif'
      : 'Georgia, serif';
  const bodyFallback =
    theme.bodyFont === 'Lora' ? 'Georgia, serif' : 'system-ui, sans-serif';

  root.style.setProperty('--font-heading', `"${theme.headingFont}", ${headingFallback}`);
  root.style.setProperty('--font-body', `"${theme.bodyFont}", ${bodyFallback}`);
}
