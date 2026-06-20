import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { ZERO, spend as spendCoins, consolidate as consolidateCoins, type Coin, type Coins, type SpendResult } from './coins';
import { ACCENTS } from './accents';
import { newId } from './id';

const STORAGE_KEY = 'rp-stasher';
export const MAX_CHARACTERS = 10;

export interface Transaction {
  id: string;
  at: string; // ISO timestamp
  deltaCp: number; // + deposit / loot, − spend / withdraw
  label?: string; // optional "longsword", etc.
}

export interface Character {
  id: string;
  name: string;
  accent: string; // accents.ts key
  pouch: Coins;
  log: Transaction[]; // newest first
}

export interface StasherData {
  version: 3;
  characters: Character[];
  selectedId: string | null;
}

function emptyData(): StasherData {
  return { version: 3, characters: [], selectedId: null };
}

function load(): StasherData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StasherData;
      if (parsed?.version === 3 && Array.isArray(parsed.characters)) return parsed;
    }
  } catch {
    // older versions / bad data: start fresh
  }
  return emptyData();
}

interface StoreApi {
  characters: Character[];
  selectedId: string | null;
  selected: Character | null;
  addCharacter: (name: string) => void;
  deleteCharacter: (id: string) => void;
  select: (id: string | null) => void;
  deposit: (coin: Coin, n: number) => void;
  withdraw: (coin: Coin, n: number) => void;
  spend: (priceCp: number, label?: string) => SpendResult;
  consolidate: () => void;
  setData: (data: StasherData) => void;
  reset: () => void;
}

const StoreContext = createContext<StoreApi | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setRaw] = useState<StasherData>(load);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  const selected = useMemo(
    () => data.characters.find((c) => c.id === data.selectedId) ?? null,
    [data.characters, data.selectedId],
  );

  // Apply a change to the currently selected character's record.
  const patchSelected = useCallback((fn: (c: Character) => Character) => {
    setRaw((prev) => {
      if (!prev.selectedId) return prev;
      return { ...prev, characters: prev.characters.map((c) => (c.id === prev.selectedId ? fn(c) : c)) };
    });
  }, []);

  const addCharacter = useCallback((name: string) => {
    setRaw((prev) => {
      if (prev.characters.length >= MAX_CHARACTERS) return prev;
      const accent = ACCENTS[prev.characters.length % ACCENTS.length].key;
      const character: Character = { id: newId(), name: name.trim() || 'Adventurer', accent, pouch: { ...ZERO }, log: [] };
      return { ...prev, characters: [...prev.characters, character], selectedId: character.id };
    });
  }, []);

  const deleteCharacter = useCallback((id: string) => {
    setRaw((prev) => {
      const characters = prev.characters.filter((c) => c.id !== id);
      const selectedId = prev.selectedId === id ? null : prev.selectedId;
      return { ...prev, characters, selectedId };
    });
  }, []);

  const select = useCallback((id: string | null) => setRaw((prev) => ({ ...prev, selectedId: id })), []);

  const logEntry = (deltaCp: number, label?: string): Transaction => ({
    id: newId(),
    at: new Date().toISOString(),
    deltaCp,
    label: label?.trim() || undefined,
  });

  const deposit = useCallback(
    (coin: Coin, n: number) => {
      patchSelected((c) => ({
        ...c,
        pouch: { ...c.pouch, [coin]: c.pouch[coin] + n },
        log: [logEntry(n * cpFor(coin), `Deposit ${n} ${coin}`), ...c.log],
      }));
    },
    [patchSelected],
  );

  const withdraw = useCallback(
    (coin: Coin, n: number) => {
      patchSelected((c) => {
        const take = Math.min(n, c.pouch[coin]);
        if (take <= 0) return c;
        return {
          ...c,
          pouch: { ...c.pouch, [coin]: c.pouch[coin] - take },
          log: [logEntry(-take * cpFor(coin), `Withdraw ${take} ${coin}`), ...c.log],
        };
      });
    },
    [patchSelected],
  );

  const spend = useCallback(
    (priceCp: number, label?: string): SpendResult => {
      const current = data.characters.find((c) => c.id === data.selectedId);
      if (!current) return { ok: false, pouch: { ...ZERO }, handedOver: { ...ZERO }, changeBack: { ...ZERO } };
      const result = spendCoins(current.pouch, priceCp);
      if (result.ok) {
        patchSelected((c) => ({ ...c, pouch: result.pouch, log: [logEntry(-priceCp, label), ...c.log] }));
      }
      return result;
    },
    [data.characters, data.selectedId, patchSelected],
  );

  const consolidate = useCallback(() => {
    patchSelected((c) => ({ ...c, pouch: consolidateCoins(c.pouch) }));
  }, [patchSelected]);

  const setData = useCallback((next: StasherData) => setRaw(next), []);
  const reset = useCallback(() => setRaw(emptyData()), []);

  return (
    <StoreContext.Provider
      value={{
        characters: data.characters,
        selectedId: data.selectedId,
        selected,
        addCharacter,
        deleteCharacter,
        select,
        deposit,
        withdraw,
        spend,
        consolidate,
        setData,
        reset,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

// local copper-value lookup (avoids importing the whole DENOMS into the hot path)
function cpFor(coin: Coin): number {
  return coin === 'pp' ? 1000 : coin === 'gp' ? 100 : coin === 'sp' ? 10 : 1;
}

export function useStore(): StoreApi {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
