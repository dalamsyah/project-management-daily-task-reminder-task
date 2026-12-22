export type Repeat = "none" | "daily" | "weekly";

export interface Column {
  id: string;
  name: string;
  color: string;
  order: number;
}

export interface Task {
  id: string;
  title: string;
  notes: string;
  columnId: string;
  order: number;
  /** Local datetime, format "YYYY-MM-DDTHH:mm" */
  due: string | null;
  /** Menit sebelum due untuk pengingat. null = tanpa pengingat */
  remindBefore: number | null;
  notified: boolean;
  repeat: Repeat;
  done: boolean;
  createdAt: number;
}

export interface AppData {
  columns: Column[];
  tasks: Task[];
}

export const COLORS = [
  "#6366f1",
  "#ec4899",
  "#f59e0b",
  "#10b981",
  "#0ea5e9",
  "#ef4444",
  "#8b5cf6",
  "#64748b",
];

export const DEFAULT_COLUMNS: Column[] = [
  { id: "c-todo", name: "Akan dikerjakan", color: COLORS[4], order: 1 },
  { id: "c-doing", name: "Sedang dikerjakan", color: COLORS[2], order: 2 },
  { id: "c-done", name: "Selesai", color: COLORS[3], order: 3 },
];
