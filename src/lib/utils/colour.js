import { cvStore } from '#lib/stores/cvStore.js';

export const ACCENTS = [
  { name: 'Green', color: '#0b6b48' },
  { name: 'Blue', color: '#2447c9' },
  { name: 'Teal', color: '#0f6e7a' },
  { name: 'Plum', color: '#7a2e8e' },
  { name: 'Wine', color: '#9b2c3c' },
  { name: 'Rust', color: '#b5431a' },
  { name: 'Ochre', color: '#8a5f0c' },
  { name: 'Slate', color: '#3e5266' },
  { name: 'Indigo', color: '#4338ca' },
  { name: 'Black', color: '#1f2328' },
];

/** Light tint of a colour for the sidebar background (mix with white). */
export function tint(hex, amount = 0.09) {
  const n = parseInt(hex.slice(1), 16);
  const mix = (c) => Math.round(255 - (255 - c) * amount);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(mix);
  return '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');
}

/** Set the accent colour and the matching sidebar tint. */
export function applyAccent(color) {
  cvStore.update((cv) => ({ ...cv, headerColor: color, accentColor: tint(color) }));
}
