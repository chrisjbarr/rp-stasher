# RP Stasher — Rebuild MVP Plan

A coin purse for D&D. Track your platinum / gold / silver / copper, deposit and
withdraw like a real adventurer, and answer "can I afford this?" — with the app
handling change correctly.

Rebuilt from scratch. The 2020 version was a generic, configurable multi-system
bank (`Stash`/`Currency` classes supporting arbitrary denominations) — which is
exactly what made "making change" unsolvable: greedy change-making is only
provably optimal for **canonical** coin systems. D&D is base-10 (1000/100/10/1),
so greedy is exact. Hardcoding D&D collapses the whole engine to ~15 lines.

## Principles

- **One D&D system, hardcoded.** No configurable denominations (that was the
  scope creep that killed v1). Generalize later only if genuinely wanted.
- **Realistic pouch.** You hold real coins; deposit/withdraw per coin type.
- **Greedy = correct.** Internally store one integer (total copper); display as
  the minimal coin breakdown. After spending, the pouch re-renders to fewest coins.
- Personal use, offline-first, no server.

## Stack

Vite + React + TS + Tailwind, state in `localStorage`, PWA, deployed to GitHub
Pages. (Same pattern as the `gromo` rebuild.)

## The engine

Denominations (copper value each):

| Coin     | key  | cp value |
| -------- | ---- | -------- |
| Platinum | `pp` | 1000     |
| Gold     | `gp` | 100      |
| Silver   | `sp` | 10       |
| Copper   | `cp` | 1        |

```ts
const DENOMS = [
  { key: 'pp', label: 'Platinum', cp: 1000 },
  { key: 'gp', label: 'Gold',     cp: 100 },
  { key: 'sp', label: 'Silver',   cp: 10 },
  { key: 'cp', label: 'Copper',   cp: 1 },
] as const;

// total copper -> minimal coin breakdown (greedy; exact for base-10)
function breakdown(totalCp: number): Record<Coin, number> { ... }

// coins -> total copper
function toCopper(coins: Partial<Record<Coin, number>>): number { ... }
```

State is a single `totalCp: number`. Everything derives from it.

## Behavior

- **Display:** pouch shown as the greedy breakdown (e.g. `1 pp · 8 gp · 0 sp · 5 cp`),
  plus a grand-total line ("worth 1805 cp / 18 gp 5 cp equivalent").
- **Deposit:** add N of a coin → `totalCp += N * coin.cp`.
- **Withdraw:** remove N of a coin → if you don't physically have N of that exact
  coin, the app breaks larger coins automatically (realistic). Blocked only if it
  would take total below zero. Implemented as `totalCp -= N * coin.cp` (guard ≥ 0),
  then re-render — base-10 makes "breaking change" just arithmetic.
- **Can I afford? / Spend (4-field pp/gp/sp/cp price entry):**
  - Affordable iff `totalCp >= priceCp`.
  - Spend → `totalCp -= priceCp`, pouch re-renders to the new minimal breakdown.
  - This is the realistic "hand over coins, take change back" result — and because
    it's base-10, the minimal breakdown *equals* the real-change result.
- **Persistence:** `localStorage`. Export / Import JSON for backup.

## Screens

1. **Stash (home)** — the four coins with current counts, a grand total, and per-coin
   deposit/withdraw controls (stepper-style, like gromo).
2. **Afford / Spend** — 4 small fields (pp/gp/sp/cp) to enter a price; shows
   afford yes/no, and a Spend button that deducts and re-renders.
3. **Data** — Export / Import JSON, reset.

## Build order

1. Scaffold Vite + React + TS + Tailwind; strip old `src/`, `tests/`, `_old/`.
2. Engine (`coins.ts`): DENOMS, `breakdown`, `toCopper`, deposit/withdraw/spend helpers.
3. localStorage store.
4. Stash screen (coins + deposit/withdraw).
5. Afford/Spend screen.
6. Export/Import.
7. PWA + Pages deploy.

When solid: merge to `main`, retire old generic `Stash`/`Currency` code.
