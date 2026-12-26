import { GlassAccentId, UiPreferences } from '../types';

export interface GlassAccentSwatch {
  id: GlassAccentId;
  nameBn: string;
  nameEn: string;
  hex: string;
  from: string;
  to: string;
  softTint: string;
  ringColor: string;
}

export const GLASS_ACCENT_SWATCHES: GlassAccentSwatch[] = [
  {
    id: 'coral',
    nameBn: 'ওয়ার্ম কোরাল',
    nameEn: 'Warm Coral',
    hex: '#E56B4E',
    from: '#EE7F5C',
    to: '#D95B3E',
    softTint: 'rgba(229, 107, 78, 0.14)',
    ringColor: 'rgba(229, 107, 78, 0.35)',
  },
  {
    id: 'emerald',
    nameBn: 'এমেরাল্ড টিল',
    nameEn: 'Emerald Teal',
    hex: '#0D9488',
    from: '#14B8A6',
    to: '#0F766E',
    softTint: 'rgba(13, 148, 136, 0.14)',
    ringColor: 'rgba(13, 148, 136, 0.35)',
  },
  {
    id: 'ocean',
    nameBn: 'ওশান ব্লু',
    nameEn: 'Ocean Blue',
    hex: '#0284C7',
    from: '#38BDF8',
    to: '#0369A1',
    softTint: 'rgba(2, 132, 199, 0.14)',
    ringColor: 'rgba(2, 132, 199, 0.35)',
  },
  {
    id: 'indigo',
    nameBn: 'রয়্যাল ইন্ডিগো',
    nameEn: 'Royal Indigo',
    hex: '#4F46E5',
    from: '#6366F1',
    to: '#4338CA',
    softTint: 'rgba(79, 70, 229, 0.14)',
    ringColor: 'rgba(79, 70, 229, 0.35)',
  },
  {
    id: 'rose',
    nameBn: 'রোজ পিঙ্ক',
    nameEn: 'Rose Pink',
    hex: '#E11D48',
    from: '#FB7185',
    to: '#BE123C',
    softTint: 'rgba(225, 29, 72, 0.14)',
    ringColor: 'rgba(225, 29, 72, 0.35)',
  },
  {
    id: 'charcoal',
    nameBn: 'ডিপ চারকোল',
    nameEn: 'Deep Charcoal',
    hex: '#1C1917',
    from: '#44403C',
    to: '#1C1917',
    softTint: 'rgba(28, 25, 23, 0.12)',
    ringColor: 'rgba(28, 25, 23, 0.28)',
  },
];

export function resolveAccentSwatch(id?: GlassAccentId): GlassAccentSwatch {
  return GLASS_ACCENT_SWATCHES.find((s) => s.id === id) || GLASS_ACCENT_SWATCHES[0];
}

export function applyGlassThemeVariables(prefs?: Partial<UiPreferences>): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const swatch = resolveAccentSwatch(prefs?.accentPreset);
  const frostPct = Math.max(0, Math.min(100, prefs?.glassFrost ?? 68));
  const blurPx = (4 + (frostPct / 100) * 28).toFixed(1);
  const shellAlpha = (0.38 + (frostPct / 100) * 0.36).toFixed(2);
  const cardAlpha = (0.36 + (frostPct / 100) * 0.32).toFixed(2);

  root.style.setProperty('--glass-accent', swatch.hex);
  root.style.setProperty('--glass-accent-from', swatch.from);
  root.style.setProperty('--glass-accent-to', swatch.to);
  root.style.setProperty('--glass-accent-soft', swatch.softTint);
  root.style.setProperty('--glass-accent-ring', swatch.ringColor);
  root.style.setProperty('--glass-blur', `${blurPx}px`);
  root.style.setProperty('--glass-alpha', shellAlpha);
  root.style.setProperty('--glass-card-alpha', cardAlpha);
  root.setAttribute('data-reduce-motion', prefs?.reduceMotion ? 'true' : 'false');
}
