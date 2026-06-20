import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { DENOMS, toCopper, gpEquivalent, formatCoins, weightLb, coinCount, type Coin } from '../coins';
import { accentByKey } from '../accents';

function CoinRow({
  coinKey,
  label,
  count,
  cpValue,
  tw,
  dot,
  onDeposit,
  onWithdraw,
}: {
  coinKey: Coin;
  label: string;
  count: number;
  cpValue: number;
  tw: string;
  dot: string;
  onDeposit: (n: number) => void;
  onWithdraw: (n: number) => void;
}) {
  const [qty, setQty] = useState(1);

  return (
    <div className="rounded-2xl bg-white/70 p-4 ring-1 ring-ink/10">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className={`inline-block h-7 w-7 rounded-full ${dot} ring-2 ring-white`} />
          <div>
            <div className="font-bold text-ink">{label}</div>
            <div className="text-xs text-ink/50">1 {coinKey} = {cpValue} cp</div>
          </div>
        </div>
        <div className="text-right">
          <div className={`text-2xl font-black leading-none ${tw}`}>{count}</div>
          <div className="text-[10px] font-medium uppercase tracking-wide text-ink/40">{coinKey}</div>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2">
        <div className="flex items-stretch overflow-hidden rounded-lg border border-ink/20 bg-white">
          <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} className="px-3 text-lg font-bold text-ink/50 active:bg-ink/5" aria-label="Fewer">
            −
          </button>
          <input
            type="number"
            inputMode="numeric"
            value={qty}
            onChange={(e) => setQty(Math.max(1, Math.floor(Number(e.target.value) || 1)))}
            className="w-12 border-x border-ink/10 text-center text-base font-bold text-ink focus:outline-none"
          />
          <button type="button" onClick={() => setQty((q) => q + 1)} className="px-3 text-lg font-bold text-ink/50 active:bg-ink/5" aria-label="More">
            +
          </button>
        </div>

        <button onClick={() => onDeposit(qty)} className="flex-1 rounded-lg bg-emerald-700/90 py-2 text-sm font-semibold text-white active:bg-emerald-800">
          Deposit
        </button>
        <button
          onClick={() => onWithdraw(qty)}
          disabled={count < qty}
          className="flex-1 rounded-lg border border-ink/20 bg-white py-2 text-sm font-semibold text-ink active:bg-ink/5 disabled:opacity-40"
        >
          Withdraw
        </button>
      </div>
    </div>
  );
}

export default function Stash() {
  const { selected, deposit, withdraw } = useStore();
  const nav = useNavigate();

  // No character selected (e.g. deep link / deleted) — back to the roster.
  useEffect(() => {
    if (!selected) nav('/', { replace: true });
  }, [selected, nav]);
  if (!selected) return null;

  const pouch = selected.pouch;
  const totalCp = toCopper(pouch);
  const accent = accentByKey(selected.accent);
  const lb = weightLb(pouch);
  const heavy = lb >= 20; // ~1000 coins

  return (
    <div className="safe-bottom">
      <header className="safe-top mb-5 flex items-center gap-3">
        <button onClick={() => nav('/')} aria-label="Characters" className="-ml-2 rounded-full p-2 text-2xl text-ink/50 active:scale-90">
          ←
        </button>
        <div className="flex items-center gap-2">
          <span className={`inline-block h-6 w-6 rounded-full ${accent.dot} ring-2 ring-white`} />
          <h1 className="text-2xl font-black tracking-tight text-ink">{selected.name}</h1>
        </div>
        <Link to="/data" className="ml-auto rounded-full p-2 text-lg text-ink/40 active:scale-90" aria-label="Data & backup">
          ⚙
        </Link>
      </header>

      <div className="mb-5 rounded-2xl bg-ink p-4 text-parchment">
        <div className="text-xs font-medium uppercase tracking-wide text-parchment/60">Total worth</div>
        <div className="mt-1 text-3xl font-black">{gpEquivalent(totalCp)} gp</div>
        <div className="mt-1 text-sm text-parchment/70">{formatCoins(pouch)}</div>
        <div className="mt-2 flex items-center justify-between border-t border-parchment/15 pt-2 text-xs text-parchment/60">
          <span>{coinCount(pouch)} coins · {lb.toFixed(1)} lb</span>
          {heavy && (
            <Link to="/data" className="font-semibold text-amber-300 active:underline">
              Heavy — visit moneychanger →
            </Link>
          )}
        </div>
      </div>

      <div className="space-y-3">
        {DENOMS.map((d) => (
          <CoinRow
            key={d.key}
            coinKey={d.key}
            label={d.label}
            count={pouch[d.key]}
            cpValue={d.cp}
            tw={d.tw}
            dot={d.dot}
            onDeposit={(n) => deposit(d.key, n)}
            onWithdraw={(n) => withdraw(d.key, n)}
          />
        ))}
      </div>

      <div className="mt-5 grid grid-cols-3 gap-2">
        <Link to="/afford" className="rounded-xl bg-copper py-3 text-center text-sm font-semibold text-white active:opacity-90">
          Afford?
        </Link>
        <Link to="/loot" className="rounded-xl border border-ink/20 bg-white py-3 text-center text-sm font-semibold text-ink active:bg-ink/5">
          Split loot
        </Link>
        <Link to="/log" className="rounded-xl border border-ink/20 bg-white py-3 text-center text-sm font-semibold text-ink active:bg-ink/5">
          Log
        </Link>
      </div>
    </div>
  );
}
