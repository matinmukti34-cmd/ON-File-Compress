import type { HistoryRecord } from "./types";

const STORAGE_KEY = "on-file-compress:local-history";
const MAX_LOCAL_RECORDS = 50;

export function readLocalHistory(): HistoryRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function appendLocalHistory(record: Omit<HistoryRecord, "id" | "createdAt">): HistoryRecord {
  const entry: HistoryRecord = {
    ...record,
    id:
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    createdAt: new Date().toISOString(),
  };

  if (typeof window !== "undefined") {
    const current = readLocalHistory();
    const updated = [entry, ...current].slice(0, MAX_LOCAL_RECORDS);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore quota errors in private browsing modes.
    }
  }

  return entry;
}

export function deleteLocalHistoryItem(id: string): HistoryRecord[] {
  const next = readLocalHistory().filter((item) => item.id !== id);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors.
    }
  }
  return next;
}

export function clearLocalHistory(): void {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(STORAGE_KEY);
  }
}
