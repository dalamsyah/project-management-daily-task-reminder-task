export type Repeat = "none" | "daily" | "weekly";

export interface Group {
  id: string;
  name: string;
  color: string;
}

export interface Task {
  id: string;
  title: string;
  notes: string;
  groupId: string | null;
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
  groups: Group[];
  tasks: Task[];
}

export const GROUP_COLORS = [
  "#6366f1",
  "#ec4899",
  "#f59e0b",
  "#10b981",
  "#0ea5e9",
  "#ef4444",
  "#8b5cf6",
  "#64748b",
];
