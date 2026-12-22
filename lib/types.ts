export type Priority = "urgent" | "high" | "normal" | "low" | "none";
export type ViewMode = "list" | "board" | "table";

export interface Member {
  id: string;
  name: string;
  color: string;
}

export interface Subtask {
  id: string;
  title: string;
  done: boolean;
}

export interface Task {
  id: string;
  projectId: string;
  /** Kolom/status tempat tugas berada */
  groupId: string;
  title: string;
  description: string;
  priority: Priority;
  assigneeId: string | null;
  /** Format "YYYY-MM-DD" */
  due: string | null;
  subtasks: Subtask[];
  order: number;
  createdAt: number;
}

export interface Group {
  id: string;
  projectId: string;
  name: string;
  color: string;
  order: number;
}

export interface Project {
  id: string;
  spaceId: string;
  name: string;
}

export interface Space {
  id: string;
  name: string;
}

export type Nav =
  | { type: "home" }
  | { type: "inbox" }
  | { type: "mytasks" }
  | { type: "project"; id: string };

export interface AppState {
  spaces: Space[];
  projects: Project[];
  groups: Group[];
  tasks: Task[];
  nav: Nav;
  view: ViewMode;
}

export const MEMBERS: Member[] = [
  { id: "u1", name: "Dimas", color: "#7c3aed" },
  { id: "u2", name: "Andi", color: "#0ea5e9" },
  { id: "u3", name: "Sari", color: "#ec4899" },
];

export const CURRENT_USER_ID = "u1";

export const PRIORITIES: { id: Priority; label: string; color: string }[] = [
  { id: "urgent", label: "Urgent", color: "#f87171" },
  { id: "high", label: "High", color: "#facc15" },
  { id: "normal", label: "Normal", color: "#60a5fa" },
  { id: "low", label: "Low", color: "#9ca3af" },
  { id: "none", label: "No priority", color: "#52525b" },
];

export const GROUP_COLORS = ["#87909e", "#4194f6", "#08c18f", "#f59e0b", "#ec4899", "#8b5cf6"];
