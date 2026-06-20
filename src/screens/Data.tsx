import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore, type StasherData } from '../store';
import { formatCoins, gpEquivalent, toCopper } from '../coins';

export default function Data() {
  const { characters, selectedId, selected, consolidate, setData, reset } = useStore();
  const nav = useNavigate();
  const fileInput = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const exportJson = () => {
    const data: StasherData = { version: 3, characters, selectedId };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'rp-stasher-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const importJson = async (file: File) => {
    try {
      const parsed = JSON.parse(await file.text()) as StasherData;
      if (parsed?.version !== 3 || !Array.isArray(parsed.characters)) {
        setMsg("That file doesn't look like a Stasher backup.");
        return;
      }
      setData(parsed);
      setMsg(`Restored ${parsed.characters.length} character${parsed.characters.length === 1 ? '' : 's'}.`);
    } catch {
      setMsg('Could not read that file.');
    }
  };

  return (
    <div className="safe-bottom">
      <header className="safe-top mb-5 flex items-center gap-3">
        <button onClick={() => nav(-1)} aria-label="Back" className="-ml-2 rounded-full p-2 text-2xl text-ink/50 active:scale-90">
          ←
        </button>
        <h1 className="text-xl font-bold text-ink">Data & Backup</h1>
      </header>

      {/* Moneychanger — consolidates the selected character's coins */}
      {selected && (
        <div className="mb-6 rounded-2xl bg-white/70 p-4 ring-1 ring-ink/10">
          <div className="font-semibold text-ink">Moneychanger — {selected.name}</div>
          <p className="mt-1 text-sm text-ink/60">
            Trade {selected.name}'s coins up into the fewest possible. Currently{' '}
            <span className="font-medium text-ink">{formatCoins(selected.pouch)}</span> ({gpEquivalent(toCopper(selected.pouch))} gp).
          </p>
          <button
            onClick={() => {
              consolidate();
              setMsg(`${selected.name}'s coins consolidated.`);
            }}
            className="mt-3 w-full rounded-xl border border-ink/20 bg-white py-2.5 text-sm font-semibold text-ink active:bg-ink/5"
          >
            Consolidate coins
          </button>
        </div>
      )}

      <p className="mb-3 text-sm leading-relaxed text-ink/60">
        Your characters live on this device. Export a backup of all {characters.length} to keep them safe or move to
        another phone.
      </p>

      <div className="space-y-3">
        <button onClick={exportJson} className="w-full rounded-xl bg-ink py-3 text-base font-semibold text-parchment active:opacity-90">
          Export backup (.json)
        </button>

        <button
          onClick={() => fileInput.current?.click()}
          className="w-full rounded-xl border border-ink/20 bg-white py-3 text-base font-semibold text-ink active:bg-ink/5"
        >
          Import backup
        </button>
        <input
          ref={fileInput}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) importJson(f);
            e.target.value = '';
          }}
        />

        <button
          onClick={() => {
            if (confirm('Erase ALL characters and their stashes? This cannot be undone.')) {
              reset();
              setMsg('Everything erased.');
            }
          }}
          className="w-full rounded-xl py-3 text-sm font-medium text-rose-600 active:bg-rose-600/10"
        >
          Erase everything
        </button>
      </div>

      {msg && <p className="mt-4 rounded-lg bg-white p-3 text-sm text-ink/70 ring-1 ring-ink/10">{msg}</p>}
    </div>
  );
}
