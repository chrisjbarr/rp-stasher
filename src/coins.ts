// D&D coin engine. The pouch holds four REAL coin counts (pp/gp/sp/cp) — coins
// never auto-consolidate. Value is derived for comparisons; spending uses
// realistic change-making (pay smallest-first, break a coin only when forced,
// take fewest-coin change back).

export type Coin = 'pp' | 'gp' | 'sp' | 'cp';

export interface Denom {
  key: Coin;
  label: string;
  cp: number; // value in copper
  tw: string; // tailwind text color class
  dot: string; // tailwind bg color class
}

// Largest -> smallest.
export const DENOMS: Denom[] = [
  { key: 'pp', label: 'Platinum', cp: 1000, tw: 'text-platinum', dot: 'bg-platinum' },
  { key: 'gp', label: 'Gold', cp: 100, tw: 'text-gold', dot: 'bg-gold' },
  { key: 'sp', label: 'Silver', cp: 10, tw: 'text-silver', dot: 'bg-silver' },
  { key: 'cp', label: 'Copper', cp: 1, tw: 'text-copper', dot: 'bg-copper' },
];

// Smallest -> largest (handy for the spend walk).
const ASC = [...DENOMS].reverse();

export type Coins = Record<Coin, number>;

export const ZERO: Coins = { pp: 0, gp: 0, sp: 0, cp: 0 };

export function cpOf(key: Coin): number {
  return DENOMS.find((d) => d.key === key)!.cp;
}

// Total copper value of a set of coins.
export function toCopper(coins: Partial<Coins>): number {
  return DENOMS.reduce((acc, d) => acc + (coins[d.key] ?? 0) * d.cp, 0);
}

// Greedy fewest-coin breakdown of a copper amount (used only for change given
// back and for the optional consolidate action — never for the held pouch).
export function breakdown(totalCp: number): Coins {
  let r = Math.max(0, Math.floor(totalCp));
  const out: Coins = { ...ZERO };
  for (const d of DENOMS) {
    out[d.key] = Math.floor(r / d.cp);
    r -= out[d.key] * d.cp;
  }
  return out;
}

// Format a coin set as a compact string, omitting zeros. e.g. "1 pp · 5 sp · 2 cp"
export function formatCoins(coins: Coins): string {
  const parts = DENOMS.filter((d) => coins[d.key] > 0).map((d) => `${coins[d.key]} ${d.key}`);
  return parts.length ? parts.join(' · ') : 'empty';
}

// Same but from a raw copper amount (for prices/change display).
export function formatCp(totalCp: number): string {
  return formatCoins(breakdown(totalCp));
}

// Total expressed in gold with two decimals ("18.05 gp").
export function gpEquivalent(totalCp: number): string {
  return (totalCp / 100).toFixed(2);
}

// D&D coins weigh 0.02 lb each (50 coins = 1 lb). Total weight of a pouch.
export function coinCount(pouch: Coins): number {
  return DENOMS.reduce((acc, d) => acc + pouch[d.key], 0);
}
export function weightLb(pouch: Coins): number {
  return coinCount(pouch) / 50;
}

export interface SpendResult {
  ok: boolean;
  pouch: Coins; // resulting pouch (unchanged if !ok)
  handedOver: Coins; // coins given to the merchant
  changeBack: Coins; // coins received as change
}

// Realistically spend `priceCp` from `pouch`.
//  1. Pay smallest-first, using each coin only while it doesn't overshoot the
//     remaining price (spends loose small coins, avoids breaking big ones).
//  2. If a remainder remains, hand over the smallest single coin >= remainder and
//     receive the difference back as fewest-coin change.
// Affordable iff total value >= price.
export function spend(pouch: Coins, priceCp: number): SpendResult {
  const fail: SpendResult = { ok: false, pouch, handedOver: { ...ZERO }, changeBack: { ...ZERO } };
  if (priceCp <= 0) return fail;
  if (toCopper(pouch) < priceCp) return fail;

  const remaining = { ...pouch };
  const handedOver: Coins = { ...ZERO };
  let owed = priceCp;

  // Step 1: pay smallest-first without overshooting.
  for (const d of ASC) {
    if (owed <= 0) break;
    if (d.cp > owed) continue; // this coin would overshoot a single unit
    const want = Math.floor(owed / d.cp);
    const use = Math.min(want, remaining[d.key]);
    if (use > 0) {
      remaining[d.key] -= use;
      handedOver[d.key] += use;
      owed -= use * d.cp;
    }
  }

  // Step 2: break the smallest single coin >= the leftover owed, take change back.
  let changeBack: Coins = { ...ZERO };
  if (owed > 0) {
    const coin = ASC.find((d) => d.cp >= owed && remaining[d.key] > 0);
    if (!coin) return fail; // shouldn't happen given the value check, but be safe
    remaining[coin.key] -= 1;
    handedOver[coin.key] += 1;
    const change = coin.cp - owed;
    owed = 0;
    changeBack = breakdown(change);
    for (const d of DENOMS) remaining[d.key] += changeBack[d.key];
  }

  return { ok: true, pouch: remaining, handedOver, changeBack };
}

// Optional "moneychanger": consolidate the pouch into the fewest coins for its
// total value. (A deliberate action, never automatic.)
export function consolidate(pouch: Coins): Coins {
  return breakdown(toCopper(pouch));
}
