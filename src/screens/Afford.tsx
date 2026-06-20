import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import {
  DENOMS,
  toCopper,
  formatCoins,
  formatCp,
  gpEquivalent,
  spend as spendCoins,
  type Coin,
  type Coins,
  ZERO,
} from '../coins';

export default function Afford() {
  const { selected, spend } = useStore();
  const nav = useNavigate();

  useEffect(() => {
    if (!selected) nav('/', { replace: true });
  }, [selected, nav]);

  const [price, setPrice] = useState<Coins>({ ...ZERO });
  const [label, setLabel] = useState('');
  const priceCp = useMemo(() => toCopper(price), [price]);

  const pouch = selected?.pouch ?? ZERO;
  const totalCp = toCopper(pouch);
  const affordable = priceCp > 0 && totalCp >= priceCp;
  const setCoin = (k: Coin, v: number) => setPrice((p) => ({ ...p, [k]: Math.max(0, Math.floor(v || 0)) }));

  const preview = useMemo(() => (priceCp > 0 ? spendCoins(pouch, priceCp) : null), [pouch, priceCp]);

  const doSpend = () => {
    if (spend(priceCp, label).ok) nav('/stash');
  };

  if (!selected) return null;

  return (
    <div className="safe-bottom">
      <header className="safe-top mb-5 flex items-center gap-3">
        <button onClick={() => nav('/stash')} aria-label="Back" className="-ml-2 rounded-full p-2 text-2xl text-ink/50 active:scale-90">
          ←
        </button>
        <div>
          <h1 className="text-xl font-bold text-ink">Can I afford it?</h1>
          <p className="text-sm text-ink/50">Enter the price</p>
        </div>
      </header>

      <div className="grid grid-cols-4 gap-2">
        {DENOMS.map((d) => (
          <label key={d.key} className="flex flex-col items-center gap-1">
            <span className={`text-xs font-bold uppercase ${d.tw}`}>{d.key}</span>
            <input
              type="number"
              inputMode="numeric"
              value={price[d.key] || ''}
              placeholder="0"
              onChange={(e) => setCoin(d.key, Number(e.target.value))}
              className="w-full rounded-xl border border-ink/20 bg-white py-3 text-center text-xl font-bold text-ink focus:border-copper focus:outline-none focus:ring-2 focus:ring-copper/20"
            />
          </label>
        ))}
      </div>

      <input
        type="text"
        value={label}
        placeholder="What is it? (optional)"
        onChange={(e) => setLabel(e.target.value)}
        className="mt-3 w-full rounded-xl border border-ink/20 bg-white px-3 py-2.5 text-base text-ink focus:border-copper focus:outline-none focus:ring-2 focus:ring-copper/20"
      />

      {priceCp > 0 && (
        <div className="mt-5 space-y-4">
          <div className="text-center text-sm text-ink/60">
            Price: <span className="font-semibold text-ink">{formatCp(priceCp)}</span> ({gpEquivalent(priceCp)} gp)
          </div>

          <div className={`rounded-2xl p-4 text-center ${affordable ? 'bg-emerald-700/10 ring-1 ring-emerald-700/30' : 'bg-rose-600/10 ring-1 ring-rose-600/30'}`}>
            <div className={`text-lg font-black ${affordable ? 'text-emerald-800' : 'text-rose-700'}`}>
              {affordable ? '✓ You can afford it' : '✗ Not enough coin'}
            </div>
            {!affordable && <div className="mt-1 text-sm text-ink/60">You're short {formatCp(priceCp - totalCp)}.</div>}
          </div>

          {affordable && preview?.ok && (
            <div className="rounded-2xl bg-white/70 p-4 text-sm ring-1 ring-ink/10">
              <Line label="You hand over" value={formatCoins(preview.handedOver)} />
              {toCopper(preview.changeBack) > 0 && <Line label="Change back" value={formatCoins(preview.changeBack)} />}
              <div className="my-2 border-t border-ink/10" />
              <Line label="Pouch after" value={formatCoins(preview.pouch)} strong />
            </div>
          )}

          <button
            onClick={doSpend}
            disabled={!affordable}
            className="w-full rounded-xl bg-copper py-3.5 text-base font-semibold text-white active:opacity-90 disabled:opacity-40"
          >
            Spend it
          </button>
        </div>
      )}
    </div>
  );
}

function Line({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-baseline justify-between py-0.5">
      <span className="text-ink/50">{label}</span>
      <span className={strong ? 'font-bold text-ink' : 'font-medium text-ink/80'}>{value}</span>
    </div>
  );
}
