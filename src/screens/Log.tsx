import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { formatCp } from '../coins';

function fmtWhen(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export default function Log() {
  const { selected } = useStore();
  const nav = useNavigate();

  useEffect(() => {
    if (!selected) nav('/', { replace: true });
  }, [selected, nav]);
  if (!selected) return null;

  const log = selected.log;

  return (
    <div className="safe-bottom">
      <header className="safe-top mb-5 flex items-center gap-3">
        <button onClick={() => nav('/stash')} aria-label="Back" className="-ml-2 rounded-full p-2 text-2xl text-ink/50 active:scale-90">
          ←
        </button>
        <div>
          <h1 className="text-xl font-bold text-ink">Ledger</h1>
          <p className="text-sm text-ink/50">{selected.name}'s coin history</p>
        </div>
      </header>

      {log.length === 0 && <p className="text-ink/50">No transactions yet.</p>}

      <div className="space-y-2">
        {log.map((t) => {
          const gain = t.deltaCp >= 0;
          return (
            <div key={t.id} className="flex items-center justify-between rounded-xl bg-white/70 px-4 py-3 ring-1 ring-ink/10">
              <div className="min-w-0">
                <div className="truncate font-medium text-ink">{t.label || (gain ? 'Deposit' : 'Spent')}</div>
                <div className="text-xs text-ink/40">{fmtWhen(t.at)}</div>
              </div>
              <div className={`shrink-0 text-sm font-bold ${gain ? 'text-emerald-700' : 'text-rose-600'}`}>
                {gain ? '+' : '−'}
                {formatCp(Math.abs(t.deltaCp))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
