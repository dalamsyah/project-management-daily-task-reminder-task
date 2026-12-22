"use client";

import { useProjectGroups, useProjectTasks, useStore } from "@/lib/store";
import { MEMBERS, PRIORITIES } from "@/lib/types";
import { cn, formatDue, isOverdue } from "@/lib/utils";
import { Avatar, PriorityFlag } from "../ui";

export default function TableView({ projectId }: { projectId: string }) {
  const { setOpenTaskId } = useStore();
  const groups = useProjectGroups(projectId);
  const tasks = useProjectTasks(projectId);
  const sorted = groups.flatMap((g) => tasks.filter((t) => t.groupId === g.id));

  return (
    <div className="overflow-x-auto p-5">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="text-xs uppercase text-zinc-500">
          <tr className="border-b border-zinc-800">
            <th className="py-2 pr-4 font-medium">Name</th>
            <th className="py-2 pr-4 font-medium">Status</th>
            <th className="py-2 pr-4 font-medium">Assignee</th>
            <th className="py-2 pr-4 font-medium">Due date</th>
            <th className="py-2 font-medium">Priority</th>
          </tr>
        </thead>
        <tbody>
          {sorted.length === 0 && (
            <tr>
              <td colSpan={5} className="py-6 text-center text-zinc-600">
                No tasks
              </td>
            </tr>
          )}
          {sorted.map((t) => {
            const g = groups.find((x) => x.id === t.groupId)!;
            return (
              <tr
                key={t.id}
                onClick={() => setOpenTaskId(t.id)}
                className="cursor-pointer border-b border-zinc-800/70 hover:bg-zinc-800/50"
              >
                <td className="py-2.5 pr-4">{t.title}</td>
                <td className="py-2.5 pr-4">
                  <span
                    className="rounded px-2 py-0.5 text-xs font-bold text-white"
                    style={{ background: g.color }}
                  >
                    {g.name}
                  </span>
                </td>
                <td className="py-2.5 pr-4">
                  <span className="flex items-center gap-2">
                    <Avatar memberId={t.assigneeId} size={20} />
                    <span className="text-zinc-400">
                      {MEMBERS.find((m) => m.id === t.assigneeId)?.name ?? ""}
                    </span>
                  </span>
                </td>
                <td
                  className={cn(
                    "py-2.5 pr-4",
                    t.due && isOverdue(t.due) ? "text-red-400" : "text-zinc-400"
                  )}
                >
                  {t.due ? formatDue(t.due) : ""}
                </td>
                <td className="py-2.5">
                  <span className="flex items-center gap-2 text-zinc-400">
                    <PriorityFlag priority={t.priority} />
                    {t.priority !== "none" && PRIORITIES.find((p) => p.id === t.priority)?.label}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
