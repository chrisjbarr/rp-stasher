import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore, MAX_CHARACTERS } from '../store';
import { accentByKey } from '../accents';
import { toCopper, gpEquivalent } from '../coins';

export default function Roster() {
  const { characters, addCharacter, deleteCharacter, select } = useStore();
  const nav = useNavigate();
  const [name, setName] = useState('');
  const [managing, setManaging] = useState(false);

  const open = (id: string) => {
    select(id);
    nav('/stash');
  };

  const add = () => {
    if (!name.trim()) return;
    addCharacter(name);
    setName('');
    // newly added becomes selected; jump into it
    nav('/stash');
  };

  return (
    <div className="safe-bottom">
      <header className="safe-top mb-6 flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-ink">RP Stasher</h1>
          <p className="mt-0.5 text-sm text-ink/50">Choose your character</p>
        </div>
        {characters.length > 0 && (
          <button onClick={() => setManaging((m) => !m)} className="text-sm font-semibold text-ink/50 active:text-ink">
            {managing ? 'Done' : 'Edit'}
          </button>
        )}
      </header>

      {characters.length === 0 && (
        <p className="mb-4 rounded-2xl bg-white/70 p-4 text-sm text-ink/60 ring-1 ring-ink/10">
          No characters yet. Name your first adventurer below to start a coin purse.
        </p>
      )}

      <div className="space-y-3">
        {characters.map((c) => {
          const accent = accentByKey(c.accent);
          const cp = toCopper(c.pouch);
          return (
            <div
              key={c.id}
              className="relative flex items-center overflow-hidden rounded-2xl bg-white/80 ring-1 ring-ink/10"
            >
              <span className={`absolute inset-y-0 left-0 w-1.5 bg-gradient-to-b ${accent.bar}`} />
              <button onClick={() => open(c.id)} className="flex flex-1 items-center justify-between py-4 pl-5 pr-4 active:bg-ink/5">
                <div className="flex items-center gap-3">
                  <span className={`inline-block h-8 w-8 rounded-full ${accent.dot} ring-2 ring-white`} />
                  <span className="text-lg font-bold text-ink">{c.name}</span>
                </div>
                <span className="text-sm font-semibold text-ink/50">{gpEquivalent(cp)} gp</span>
              </button>
              {managing && (
                <button
                  onClick={() => {
                    if (confirm(`Delete ${c.name}? This erases their stash.`)) deleteCharacter(c.id);
                  }}
                  className="px-4 text-sm font-semibold text-rose-600 active:scale-90"
                >
                  Delete
                </button>
              )}
            </div>
          );
        })}
      </div>

      {characters.length < MAX_CHARACTERS && (
        <div className="mt-6">
          <div className="flex gap-2">
            <input
              type="text"
              value={name}
              placeholder="New character name"
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && add()}
              className="flex-1 rounded-xl border border-ink/20 bg-white px-3 py-3 text-base text-ink focus:border-copper focus:outline-none focus:ring-2 focus:ring-copper/20"
            />
            <button
              onClick={add}
              disabled={!name.trim()}
              className="rounded-xl bg-copper px-5 text-base font-semibold text-white active:opacity-90 disabled:opacity-40"
            >
              Add
            </button>
          </div>
          <p className="mt-2 text-center text-xs text-ink/40">{characters.length} / {MAX_CHARACTERS} characters</p>
        </div>
      )}

      <button
        onClick={() => nav('/data')}
        className="mt-6 w-full rounded-xl border border-ink/15 py-2.5 text-sm font-medium text-ink/50 active:bg-ink/5"
      >
        Data & backup
      </button>
    </div>
  );
}
