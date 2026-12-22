"use client";

import { Inbox, ListTodo } from "lucide-react";
import { useStore } from "@/lib/store";
import { CURRENT_USER_ID } from "@/lib/types";
import { cn, formatDue, isOverdue } from "@/lib/utils";
import { PriorityFlag } from "../ui";

export function HomeView() {
  const s = useStore();
  return (
    <div className="p-6">
      <h1 className="mb-4 text-lg font-semibold">Projects</h1>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {s.state.projects.map((p) => {
          const tasks = s.state.tasks.filter((t) => t.projectId === p.id);
          const space = s.state.spaces.find((x) => x.id === p.spaceId);
          const doneGroup = s.state.groups.find(
            (g) => g.projectId === p.id && g.name === "COMPLETE"
          );
          const done = tasks.filter((t) => t.groupId === doneGroup?.id).length;
          return (
            <button
              key={p.id}
              onClick={() => s.setNav({ type: "project", id: p.id })}
              className="rounded-xl border border-zinc-800 bg-zinc-900 p-4 text-left hover:border-zinc-600"
            >
              <p className="flex items-center gap-2 font-medium">
                <ListTodo size={16} className="text-violet-400" />
                {p.name}
              </p>
              <p className="mt-1 text-xs text-zinc-500">{space?.name}</p>
              <p className="mt-3 text-sm text-zinc-400">
                {tasks.length} tasks, {done} complete
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function InboxView() {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-24 text-zinc-500">
      <Inbox size={36} />
      <p>Nothing in your inbox.</p>
    </div>
  );
}

export function MyTasksView() {
  const s = useStore();
  const mine = s.state.tasks.filter((t) => t.assigneeId === CURRENT_USER_ID);
  return (
    <div className="p-6">
      <h1 className="mb-4 text-lg font-semibold">Assigned to me</h1>
      {mine.length === 0 ? (
        <p className="text-sm text-zinc-500">No tasks assigned to you.</p>
      ) : (
        <ul className="divide-y divide-zinc-800 rounded-lg border border-zinc-800">
          {mine.map((t) => {
            const project = s.state.projects.find((p) => p.id === t.projectId);
            const group = s.state.groups.find((g) => g.id === t.groupId);
            return (
              <li
                key={t.id}
                onClick={() => s.setOpenTaskId(t.id)}
                className="flex cursor-pointer items-center gap-4 px-4 py-2.5 hover:bg-zinc-800/50"
              >
                <span className="min-w-0 flex-1 truncate text-sm">{t.title}</span>
                <span className="text-xs text-zinc-500">{project?.name}</span>
                <span
                  className="rounded px-2 py-0.5 text-xs font-bold text-white"
                  style={{ background: group?.color }}
                >
                  {group?.name}
                </span>
                <span
                  className={cn(
                    "w-20 text-xs",
                    t.due && isOverdue(t.due) ? "text-red-400" : "text-zinc-400"
                  )}
                >
                  {t.due ? formatDue(t.due) : ""}
                </span>
                <PriorityFlag priority={t.priority} />
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
