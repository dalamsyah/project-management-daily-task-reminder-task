"use client";

import { useEffect, useRef, useState } from "react";
import { Calendar, Circle, Flag, ListChecks, Plus, Trash2, User, X } from "lucide-react";
import { useStore } from "@/lib/store";
import { MEMBERS, PRIORITIES, type Priority } from "@/lib/types";
import { uid } from "@/lib/utils";
import { Avatar } from "../ui";

const field =
  "w-full rounded-md border border-zinc-700 bg-zinc-800 px-2.5 py-1.5 text-sm text-zinc-100 outline-none focus:border-violet-500";

export default function TaskModal() {
  const s = useStore();
  const task = s.state.tasks.find((t) => t.id === s.openTaskId);
  const titleRef = useRef<HTMLInputElement>(null);
  const [sub, setSub] = useState("");
  const openId = s.openTaskId;

  useEffect(() => {
    if (!openId) return;
    titleRef.current?.focus();
    titleRef.current?.select();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && s.setOpenTaskId(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openId]);

  if (!task) return null;
  const groups = s.state.groups
    .filter((g) => g.projectId === task.projectId)
    .sort((a, b) => a.order - b.order);
  const update = (patch: Parameters<typeof s.updateTask>[1]) => s.updateTask(task.id, patch);
  const done = task.subtasks.filter((x) => x.done).length;

  const addSub = () => {
    const title = sub.trim();
    if (!title) return;
    update({ subtasks: [...task.subtasks, { id: uid(), title, done: false }] });
    setSub("");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4 pt-12"
      onMouseDown={(e) => e.target === e.currentTarget && s.setOpenTaskId(null)}
    >
      <div className="grid w-full max-w-3xl overflow-hidden rounded-xl border border-zinc-700 bg-zinc-900 shadow-2xl md:grid-cols-[1fr_260px]">
        <div className="space-y-5 p-6">
          <input
            ref={titleRef}
            value={task.title}
            onChange={(e) => update({ title: e.target.value })}
            placeholder="Task name"
            className="w-full bg-transparent text-xl font-semibold outline-none placeholder:text-zinc-600"
          />
          {task.recurringId && (
            <p className="-mt-3 text-xs text-violet-400">Created from a recurring task</p>
          )}

          <div>
            <h3 className="mb-1.5 text-xs font-semibold uppercase text-zinc-500">Description</h3>
            <textarea
              value={task.description}
              onChange={(e) => update({ description: e.target.value })}
              rows={5}
              placeholder="Add a description..."
              className={field}
            />
          </div>

          <div>
            <h3 className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase text-zinc-500">
              <ListChecks size={14} />
              Subtasks
              {task.subtasks.length > 0 && (
                <span className="font-normal normal-case">
                  {done}/{task.subtasks.length}
                </span>
              )}
            </h3>
            <ul className="space-y-1">
              {task.subtasks.map((st) => (
                <li key={st.id} className="group flex items-center gap-2 rounded px-1 py-1 hover:bg-zinc-800">
                  <input
                    type="checkbox"
                    checked={st.done}
                    onChange={() =>
                      update({
                        subtasks: task.subtasks.map((x) =>
                          x.id === st.id ? { ...x, done: !x.done } : x
                        ),
                      })
                    }
                    className="h-4 w-4 accent-violet-500"
                  />
                  <span
                    className={`flex-1 text-sm ${st.done ? "text-zinc-500 line-through" : ""}`}
                  >
                    {st.title}
                  </span>
                  <button
                    onClick={() =>
                      update({ subtasks: task.subtasks.filter((x) => x.id !== st.id) })
                    }
                    className="text-zinc-600 opacity-0 hover:text-red-400 group-hover:opacity-100"
                    title="Remove subtask"
                  >
                    <X size={14} />
                  </button>
                </li>
              ))}
            </ul>
            <form
              className="mt-2 flex items-center gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                addSub();
              }}
            >
              <Plus size={14} className="text-zinc-500" />
              <input
                value={sub}
                onChange={(e) => setSub(e.target.value)}
                placeholder="Add subtask, press Enter"
                className="flex-1 bg-transparent text-sm outline-none placeholder:text-zinc-600"
              />
            </form>
          </div>
        </div>

        <aside className="space-y-4 border-t border-zinc-800 bg-zinc-950/50 p-5 md:border-l md:border-t-0">
          <div className="flex justify-end">
            <button
              onClick={() => s.setOpenTaskId(null)}
              className="rounded p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white"
              title="Close"
            >
              <X size={18} />
            </button>
          </div>

          <label className="block text-xs text-zinc-400">
            <span className="mb-1 flex items-center gap-1.5">
              <Circle size={13} /> Status
            </span>
            <select
              className={field}
              value={task.groupId}
              onChange={(e) => update({ groupId: e.target.value })}
            >
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-xs text-zinc-400">
            <span className="mb-1 flex items-center gap-1.5">
              <User size={13} /> Assignee
            </span>
            <div className="flex items-center gap-2">
              <Avatar memberId={task.assigneeId} size={26} />
              <select
                className={field}
                value={task.assigneeId ?? ""}
                onChange={(e) => update({ assigneeId: e.target.value || null })}
              >
                <option value="">Unassigned</option>
                {MEMBERS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
          </label>

          <label className="block text-xs text-zinc-400">
            <span className="mb-1 flex items-center gap-1.5">
              <Flag size={13} /> Priority
            </span>
            <select
              className={field}
              value={task.priority}
              onChange={(e) => update({ priority: e.target.value as Priority })}
            >
              {PRIORITIES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-xs text-zinc-400">
            <span className="mb-1 flex items-center gap-1.5">
              <Calendar size={13} /> Due date
            </span>
            <input
              type="date"
              className={field}
              value={task.due ?? ""}
              onChange={(e) => update({ due: e.target.value || null })}
            />
          </label>

          <button
            onClick={() => {
              if (confirm(`Delete "${task.title}"?`)) {
                s.setOpenTaskId(null);
                s.deleteTask(task.id);
              }
            }}
            className="flex w-full items-center justify-center gap-1.5 rounded-md border border-red-900/60 px-3 py-1.5 text-sm text-red-400 hover:bg-red-950/40"
          >
            <Trash2 size={14} />
            Delete task
          </button>
        </aside>
      </div>
    </div>
  );
}
