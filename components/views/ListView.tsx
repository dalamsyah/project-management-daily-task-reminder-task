"use client";

import { Calendar } from "lucide-react";
import { useProjectGroups, useProjectTasks, useStore } from "@/lib/store";
import { cn, formatDue, isOverdue } from "@/lib/utils";
import { Avatar, PriorityFlag } from "../ui";

export default function ListView({ projectId }: { projectId: string }) {
  const { setOpenTaskId } = useStore();
  const groups = useProjectGroups(projectId);
  const tasks = useProjectTasks(projectId);

  return (
    <div className="space-y-6 p-5">
      {groups.map((g) => {
        const rows = tasks.filter((t) => t.groupId === g.id);
        return (
          <section key={g.id}>
            <h2 className="mb-2 flex items-center gap-2 text-xs font-bold tracking-wide">
              <span className="rounded px-2 py-0.5 text-white" style={{ background: g.color }}>
                {g.name}
              </span>
              <span className="font-normal text-zinc-500">{rows.length}</span>
            </h2>
            <ul className="divide-y divide-zinc-800 rounded-lg border border-zinc-800">
              {rows.length === 0 && (
                <li className="px-4 py-3 text-sm text-zinc-600">No tasks</li>
              )}
              {rows.map((t) => (
                <li
                  key={t.id}
                  onClick={() => setOpenTaskId(t.id)}
                  className="flex cursor-pointer items-center gap-4 px-4 py-2.5 hover:bg-zinc-800/50"
                >
                  <span className="min-w-0 flex-1 truncate text-sm">{t.title}</span>
                  <Avatar memberId={t.assigneeId} size={20} />
                  <span
                    className={cn(
                      "flex w-24 items-center gap-1 text-xs",
                      t.due && isOverdue(t.due) ? "text-red-400" : "text-zinc-400"
                    )}
                  >
                    <Calendar size={13} />
                    {t.due && formatDue(t.due)}
                  </span>
                  <PriorityFlag priority={t.priority} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
