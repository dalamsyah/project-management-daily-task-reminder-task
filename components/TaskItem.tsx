"use client";

import { useState } from "react";
import type { Group, Task } from "@/lib/types";
import { formatDue, parseLocal } from "@/lib/date";
import TaskForm, { type TaskDraft } from "./TaskForm";

interface Props {
  task: Task;
  groups: Group[];
  onToggle: () => void;
  onDelete: () => void;
  onUpdate: (d: TaskDraft) => void;
}

export default function TaskItem({ task, groups, onToggle, onDelete, onUpdate }: Props) {
  const [editing, setEditing] = useState(false);
  const group = groups.find((g) => g.id === task.groupId);
  const overdue = !task.done && task.due && parseLocal(task.due).getTime() < Date.now();

  if (editing) {
    return (
      <li className="rounded-xl border border-indigo-200 bg-white p-4">
        <TaskForm
          groups={groups}
          initial={task}
          submitLabel="Simpan"
          onSubmit={(d) => {
            onUpdate(d);
            setEditing(false);
          }}
          onCancel={() => setEditing(false)}
        />
      </li>
    );
  }

  return (
    <li className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-3">
      <input
        type="checkbox"
        checked={task.done}
        onChange={onToggle}
        className="mt-1 h-5 w-5 cursor-pointer accent-indigo-600"
        aria-label={`Selesaikan ${task.title}`}
      />
      <div className="min-w-0 flex-1">
        <p className={`break-words font-medium ${task.done ? "text-slate-400 line-through" : ""}`}>
          {task.title}
        </p>
        {task.notes && (
          <p className="mt-0.5 whitespace-pre-wrap break-words text-sm text-slate-500">
            {task.notes}
          </p>
        )}
        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
          {group && (
            <span
              className="rounded-full px-2 py-0.5 font-medium text-white"
              style={{ background: group.color }}
            >
              {group.name}
            </span>
          )}
          {task.due && (
            <span className={overdue ? "font-medium text-red-600" : "text-slate-500"}>
              {formatDue(task.due)}
              {overdue && " (terlambat)"}
            </span>
          )}
          {task.remindBefore !== null && task.due && (
            <span className="text-slate-500">🔔</span>
          )}
          {task.repeat !== "none" && (
            <span className="text-slate-500">
              🔁 {task.repeat === "daily" ? "harian" : "mingguan"}
            </span>
          )}
        </div>
      </div>
      <div className="flex shrink-0 gap-1 text-sm">
        <button
          onClick={() => setEditing(true)}
          className="rounded px-2 py-1 text-slate-500 hover:bg-slate-100"
        >
          Ubah
        </button>
        <button
          onClick={() => confirm(`Hapus "${task.title}"?`) && onDelete()}
          className="rounded px-2 py-1 text-red-500 hover:bg-red-50"
        >
          Hapus
        </button>
      </div>
    </li>
  );
}
