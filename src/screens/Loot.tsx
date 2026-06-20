import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DENOMS, toCopper, formatCp, gpEquivalent, type Coin, type Coins, ZERO } from '../coins';

// Pure table calculator: divide a loot pile evenly among N players, exact down to
// copper, with any final remainder shown for someone to claim. Doesn't touch pouches.
export default function Loot() {
  const nav = useNavigate();
  const [pile, setPile] = useState<Coins>({ ...ZERO });
  const [players, setPlayers] = useState(4);

  const totalCp = useMemo(() => toCopper(pile), [pile]);
  const setCoin = (k: Coin, v: number) => setPile((p) => ({ ...p, [k]: Math.max(0, Math.floor(v || 0)) }));

  const share = players > 0 ? Math.floor(totalCp / players) : 0;
  const remainder = players > 0 ? totalCp - share * players : 0;

  return (
    <div className="safe-bottom">
      <header className="safe-top mb-5 flex items-center gap-3">
        <button onClick={() => nav('/stash')} aria-label="Back" className="-ml-2 rounded-full p-2 text-2xl text-ink/50 active:scale-90">
          ←
        </button>
        <div>
          <h1 className="text-xl font-bold text-ink">Split the loot</h1>
          <p className="text-sm text-ink/50">Divide a pile evenly</p>
        </div>
      </header>

      <div className="grid grid-cols-4 gap-2">
        {DENOMS.map((d) => (
          <label key={d.key} className="flex flex-col items-center gap-1">
            <span className={`text-xs font-bold uppercase ${d.tw}`}>{d.key}</span>
            <input
              type="number"
              inputMode="numeric"
              value={pile[d.key] || ''}
              placeholder="0"
              onChange={(e) => setCoin(d.key, Number(e.target.value))}
              className="w-full rounded-xl border border-ink/20 bg-white py-3 text-center text-xl font-bold text-ink focus:border-copper focus:outline-none focus:ring-2 focus:ring-copper/20"
            />
          </label>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between rounded-xl bg-white/70 px-4 py-3 ring-1 ring-ink/10">
        <span className="text-sm font-medium text-ink/60">Split between</span>
        <div className="flex items-stretch overflow-hidden rounded-lg border border-ink/20 bg-white">
          <button onClick={() => setPlayers((p) => Math.max(1, p - 1))} className="px-3 text-lg font-bold text-ink/50 active:bg-ink/5">−</button>
          <span className="w-12 border-x border-ink/10 py-2 text-center text-base font-bold text-ink">{players}</span>
          <button onClick={() => setPlayers((p) => Math.min(20, p + 1))} className="px-3 text-lg font-bold text-ink/50 active:bg-ink/5">+</button>
        </div>
      </div>

      {totalCp > 0 && (
        <div className="mt-5 space-y-3">
          <div className="text-center text-sm text-ink/60">
            Pile: <span className="font-semibold text-ink">{formatCp(totalCp)}</span> ({gpEquivalent(totalCp)} gp)
          </div>

          <div className="rounded-2xl bg-ink p-4 text-parchment">
            <div className="text-xs font-medium uppercase tracking-wide text-parchment/60">Each player gets</div>
            <div className="mt-1 text-2xl font-black">{gpEquivalent(share)} gp</div>
            <div className="mt-1 text-sm text-parchment/70">{formatCp(share)}</div>
          </div>

          <div className="rounded-xl bg-white/70 px-4 py-3 text-sm ring-1 ring-ink/10">
            <span className="text-ink/50">Left over: </span>
            <span className="font-semibold text-ink">{remainder > 0 ? formatCp(remainder) : 'nothing — even split!'}</span>
          </div>
        </div>
      )}
    </div>
  );
}
