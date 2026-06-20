// Accent colors for characters, picked round-robin as you add them. Tailwind
// classes for the roster dot and card edge.
export interface Accent {
  key: string;
  dot: string; // bg color
  bar: string; // gradient for a card edge
}

export const ACCENTS: Accent[] = [
  { key: 'crimson', dot: 'bg-rose-600', bar: 'from-rose-500 to-rose-700' },
  { key: 'forest', dot: 'bg-emerald-600', bar: 'from-emerald-500 to-emerald-700' },
  { key: 'azure', dot: 'bg-sky-600', bar: 'from-sky-500 to-sky-700' },
  { key: 'amethyst', dot: 'bg-violet-600', bar: 'from-violet-500 to-violet-700' },
  { key: 'amber', dot: 'bg-amber-500', bar: 'from-amber-400 to-amber-600' },
  { key: 'teal', dot: 'bg-teal-600', bar: 'from-teal-500 to-teal-700' },
  { key: 'slate', dot: 'bg-slate-600', bar: 'from-slate-500 to-slate-700' },
  { key: 'fuchsia', dot: 'bg-fuchsia-600', bar: 'from-fuchsia-500 to-fuchsia-700' },
  { key: 'lime', dot: 'bg-lime-600', bar: 'from-lime-500 to-lime-700' },
  { key: 'orange', dot: 'bg-orange-600', bar: 'from-orange-500 to-orange-700' },
];

export function accentByKey(key: string): Accent {
  return ACCENTS.find((a) => a.key === key) ?? ACCENTS[0];
}
