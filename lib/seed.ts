import type { AppState, Group } from "./types";
import { GROUP_COLORS } from "./types";

export function defaultGroups(projectId: string): Group[] {
  return [
    { id: `${projectId}-todo`, projectId, name: "TO DO", color: GROUP_COLORS[0], order: 1 },
    { id: `${projectId}-doing`, projectId, name: "IN PROGRESS", color: GROUP_COLORS[1], order: 2 },
    { id: `${projectId}-done`, projectId, name: "COMPLETE", color: GROUP_COLORS[2], order: 3 },
  ];
}

const mk = (n: number, extra: Partial<AppState["tasks"][number]> = {}): AppState["tasks"][number] => ({
  id: `task-${n}`,
  projectId: "p1",
  groupId: "p1-todo",
  title: `Task ${n}`,
  description: "",
  priority: "none",
  assigneeId: null,
  due: null,
  subtasks: [],
  order: n,
  createdAt: Date.now(),
  ...extra,
});

export function seedState(): AppState {
  return {
    spaces: [{ id: "s1", name: "Team Space" }],
    projects: [
      { id: "p1", spaceId: "s1", name: "Project 1" },
      { id: "p2", spaceId: "s1", name: "Project 2" },
    ],
    groups: [...defaultGroups("p1"), ...defaultGroups("p2")],
    tasks: [
      mk(1, { priority: "high", assigneeId: "u1" }),
      mk(2, { priority: "normal" }),
      mk(3),
    ],
    recurring: [],
    nav: { type: "project", id: "p1" },
    view: "board",
  };
}
