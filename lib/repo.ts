import type { AppData, Column, Task } from "./types";
import { DEFAULT_COLUMNS } from "./types";

/** Lapisan penyimpanan. Ada dua implementasi: lokal (browser) dan Firestore. */
export interface Repo {
  subscribe(cb: (d: AppData) => void): () => void;
  saveTask(t: Task): void;
  deleteTask(id: string): void;
  saveColumn(c: Column): void;
  deleteColumn(id: string): void;
}

const KEY = "daily-task:v2";

const upsert = <T extends { id: string }>(arr: T[], item: T): T[] =>
  arr.some((x) => x.id === item.id)
    ? arr.map((x) => (x.id === item.id ? item : x))
    : [...arr, item];

export function createLocalRepo(): Repo {
  let data: AppData = { columns: DEFAULT_COLUMNS, tasks: [] };
  let loaded = false;
  const listeners = new Set<(d: AppData) => void>();

  const load = () => {
    if (loaded) return;
    loaded = true;
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) data = JSON.parse(raw) as AppData;
    } catch {
      /* data rusak: pakai default */
    }
  };
  const emit = () => {
    localStorage.setItem(KEY, JSON.stringify(data));
    listeners.forEach((l) => l(data));
  };

  return {
    subscribe(cb) {
      load();
      listeners.add(cb);
      cb(data);
      const onStorage = (e: StorageEvent) => {
        if (e.key === KEY && e.newValue) {
          data = JSON.parse(e.newValue);
          listeners.forEach((l) => l(data));
        }
      };
      window.addEventListener("storage", onStorage);
      return () => {
        listeners.delete(cb);
        window.removeEventListener("storage", onStorage);
      };
    },
    saveTask(t) {
      data = { ...data, tasks: upsert(data.tasks, t) };
      emit();
    },
    deleteTask(id) {
      data = { ...data, tasks: data.tasks.filter((t) => t.id !== id) };
      emit();
    },
    saveColumn(c) {
      data = { ...data, columns: upsert(data.columns, c) };
      emit();
    },
    deleteColumn(id) {
      data = { ...data, columns: data.columns.filter((c) => c.id !== id) };
      emit();
    },
  };
}
