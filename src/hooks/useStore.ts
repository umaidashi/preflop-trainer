import { useCallback, useSyncExternalStore } from "react";
import type { HandResult, Tab, TableSize } from "../data/types";

interface Store {
  history: HandResult[];
  tab: Tab;
  tableSize: TableSize;
  sessionId: string;
}

const STORAGE_KEY = "preflop-trainer";

function getSessionId(): string {
  const today = new Date().toISOString().slice(0, 10);
  return `session-${today}`;
}

function loadStore(): Store {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...parsed, tab: "train", sessionId: getSessionId() };
    }
  } catch {
    // ignore
  }
  return { history: [], tab: "train", tableSize: "6-max", sessionId: getSessionId() };
}

let store: Store = loadStore();
const listeners = new Set<() => void>();

function emitChange() {
  for (const l of listeners) l();
  // persist (exclude tab)
  const { tab: _, ...rest } = store;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(rest));
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return store;
}

export function useStore() {
  const state = useSyncExternalStore(subscribe, getSnapshot);

  const setTab = useCallback((tab: Tab) => {
    store = { ...store, tab };
    emitChange();
  }, []);

  const addResult = useCallback((result: HandResult) => {
    store = { ...store, history: [result, ...store.history] };
    emitChange();
  }, []);

  const clearHistory = useCallback(() => {
    store = { ...store, history: [] };
    emitChange();
  }, []);

  const setTableSize = useCallback((tableSize: TableSize) => {
    store = { ...store, tableSize };
    emitChange();
  }, []);

  return { ...state, setTab, addResult, clearHistory, setTableSize };
}

// Derived data helpers
export function getTodayHands(history: HandResult[]): HandResult[] {
  const today = new Date().toISOString().slice(0, 10);
  return history.filter((h) => new Date(h.timestamp).toISOString().slice(0, 10) === today);
}

export function getAccuracy(hands: HandResult[]): number {
  if (hands.length === 0) return 0;
  return Math.round((hands.filter((h) => h.isCorrect).length / hands.length) * 100);
}

export function getSessionCount(history: HandResult[]): number {
  const sessions = new Set(history.map((h) => new Date(h.timestamp).toISOString().slice(0, 10)));
  return sessions.size;
}

export function getPositionAccuracy(history: HandResult[], position: string): number {
  const posHands = history.filter((h) => h.position === position);
  return getAccuracy(posHands);
}

export function getMostMissed(history: HandResult[]): { hand: string; missed: number; accuracy: number }[] {
  const handMap = new Map<string, { total: number; correct: number }>();
  for (const h of history) {
    const existing = handMap.get(h.hand) || { total: 0, correct: 0 };
    existing.total++;
    if (h.isCorrect) existing.correct++;
    handMap.set(h.hand, existing);
  }

  return Array.from(handMap.entries())
    .map(([hand, { total, correct }]) => ({
      hand,
      missed: total - correct,
      accuracy: Math.round((correct / total) * 100),
    }))
    .filter((h) => h.missed > 0)
    .sort((a, b) => b.missed - a.missed)
    .slice(0, 3);
}
