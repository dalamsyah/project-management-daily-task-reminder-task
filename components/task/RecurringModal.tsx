"use client";

import { useEffect, useState } from "react";
import { Pencil, Plus, Repeat, Trash2, X } from "lucide-react";
import { useProjectGroups, useStore } from "@/lib/store";
import { MEMBERS, PRIORITIES, type Frequency, type Priority, type RecurringTemplate } from "@/lib/types";
import { WEEKDAYS, describeSchedule, toDateStr } from "@/lib/recurring";
import { cn } from "@/lib/utils";

const field =
  "w-full rounded-md border border-zinc-700 bg-zinc-800 px-2.5 py-1.5 text-sm text-zinc-100 outline-none focus:border-violet-500";

type Draft = Omit<RecurringTemplate, "id" | "lastGenerated">;

export default function RecurringModal({
  projectId,
  onClose,
}: {
  projectId: string;
  onClose: () => void;
}) {
  const s = useStore();
  const groups = useProjectGroups(projectId);
  const templates = s.state.recurring.filter((r) => r.projectId === projectId);
  const [editing, setEditing] = useState<string | "new" | null>(templates.length ? null : "new");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4 pt-12"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-xl rounded-xl border border-zinc-700 bg-zinc-900 p-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <Repeat size={18} className="text-violet-400" />
            Recurring tasks
          </h2>
          <button onClick={onClose} className="rounded p-1 text-zinc-400 hover:bg-zinc-800">
            <X size={18} />
          </button>
        </div>

        <p className="mb-4 text-xs text-zinc-500">
          Tasks are created automatically when the app is open on or after the scheduled date. If
          several dates were missed, only the latest one is created.
        </p>

        {editing === null && (
          <>
            <ul className="mb-3 space-y-2">
              {templates.map((r) => (
                <li
                  key={r.id}
                  className="flex items-center gap-3 rounded-lg border border-zinc-800 px-3 py-2"
                >
                  <input
                    type="checkbox"
                    checked={r.active}
                    onChange={() => s.updateRecurring(r.id, { active: !r.active })}
                    className="h-4 w-4 accent-violet-500"
                    title={r.active ? "Active" : "Paused"}
                  />
                  <div className={cn("min-w-0 flex-1", !r.active && "opacity-50")}>
                    <p className="truncate text-sm">{r.title}</p>
                    <p className="text-xs text-zinc-500">
                      {describeSchedule(r)} · to{" "}
                      {groups.find((g) => g.id === r.groupId)?.name ?? "first group"}
                    </p>
                  </div>
                  <button
                    onClick={() => setEditing(r.id)}
                    className="rounded p-1 text-zinc-400 hover:text-white"
                    title="Edit"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    onClick={() => confirm(`Delete "${r.title}"?`) && s.deleteRecurring(r.id)}
                    className="rounded p-1 text-zinc-400 hover:text-red-400"
                    title="Delete"
                  >
                    <Trash2 size={14} />
                  </button>
                </li>
              ))}
            </ul>
            <button
              onClick={() => setEditing("new")}
              className="flex items-center gap-1.5 rounded-md bg-violet-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-violet-500"
            >
              <Plus size={15} />
              New recurring task
            </button>
          </>
        )}

        {editing !== null && (
          <TemplateForm
            projectId={projectId}
            initial={templates.find((r) => r.id === editing)}
            firstGroupId={groups[0]?.id ?? ""}
            onCancel={() => (templates.length ? setEditing(null) : onClose())}
            onSave={(d) => {
              if (editing === "new") s.addRecurring(d);
              else s.updateRecurring(editing, d);
              s.runRecurring();
              setEditing(null);
            }}
          />
        )}
      </div>
    </div>
  );
}

function TemplateForm({
  projectId,
  initial,
  firstGroupId,
  onSave,
  onCancel,
}: {
  projectId: string;
  initial?: RecurringTemplate;
  firstGroupId: string;
  onSave: (d: Draft) => void;
  onCancel: () => void;
}) {
  const groups = useProjectGroups(projectId);
  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [groupId, setGroupId] = useState(initial?.groupId ?? firstGroupId);
  const [assigneeId, setAssigneeId] = useState<string | null>(initial?.assigneeId ?? null);
  const [priority, setPriority] = useState<Priority>(initial?.priority ?? "none");
  const [frequency, setFrequency] = useState<Frequency>(initial?.frequency ?? "daily");
  const [weekdays, setWeekdays] = useState<number[]>(initial?.weekdays ?? [1]);
  const [monthDay, setMonthDay] = useState(initial?.monthDay ?? 1);
  const [startDate, setStartDate] = useState(initial?.startDate ?? toDateStr(new Date()));
  const [subtasks, setSubtasks] = useState((initial?.subtasks ?? []).join("\n"));

  const valid = title.trim() && startDate && (frequency !== "weekly" || weekdays.length > 0);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid) return;
    onSave({
      projectId,
      groupId,
      title: title.trim(),
      description: description.trim(),
      priority,
      assigneeId,
      subtasks: subtasks
        .split("\n")
        .map((x) => x.trim())
        .filter(Boolean),
      frequency,
      weekdays,
      monthDay: Math.min(31, Math.max(1, monthDay || 1)),
      startDate,
      active: initial?.active ?? true,
    });
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <input
        autoFocus
        className={field}
        placeholder="Task name"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <textarea
        className={field}
        rows={2}
        placeholder="Description (optional)"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />

      <div className="grid grid-cols-2 gap-3">
        <label className="text-xs text-zinc-400">
          Repeat
          <select
            className={cn(field, "mt-1")}
            value={frequency}
            onChange={(e) => setFrequency(e.target.value as Frequency)}
          >
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
          </select>
        </label>
        <label className="text-xs text-zinc-400">
          Starting from
          <input
            type="date"
            className={cn(field, "mt-1")}
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </label>
      </div>

      {frequency === "weekly" && (
        <div className="flex gap-1.5">
          {WEEKDAYS.map((d, i) => {
            const on = weekdays.includes(i);
            return (
              <button
                type="button"
                key={d}
                onClick={() =>
                  setWeekdays(on ? weekdays.filter((x) => x !== i) : [...weekdays, i])
                }
                className={cn(
                  "flex-1 rounded-md border px-1 py-1.5 text-xs",
                  on
                    ? "border-violet-500 bg-violet-600/30 text-violet-200"
                    : "border-zinc-700 text-zinc-400 hover:bg-zinc-800"
                )}
              >
                {d}
              </button>
            );
          })}
        </div>
      )}

      {frequency === "monthly" && (
        <label className="block text-xs text-zinc-400">
          Day of month (short months use the last day)
          <input
            type="number"
            min={1}
            max={31}
            className={cn(field, "mt-1")}
            value={monthDay}
            onChange={(e) => setMonthDay(Number(e.target.value))}
          />
        </label>
      )}

      <div className="grid grid-cols-3 gap-3">
        <label className="text-xs text-zinc-400">
          Create in
          <select
            className={cn(field, "mt-1")}
            value={groupId}
            onChange={(e) => setGroupId(e.target.value)}
          >
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs text-zinc-400">
          Assignee
          <select
            className={cn(field, "mt-1")}
            value={assigneeId ?? ""}
            onChange={(e) => setAssigneeId(e.target.value || null)}
          >
            <option value="">Unassigned</option>
            {MEMBERS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs text-zinc-400">
          Priority
          <select
            className={cn(field, "mt-1")}
            value={priority}
            onChange={(e) => setPriority(e.target.value as Priority)}
          >
            {PRIORITIES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="block text-xs text-zinc-400">
        Subtasks (one per line)
        <textarea
          className={cn(field, "mt-1")}
          rows={3}
          value={subtasks}
          onChange={(e) => setSubtasks(e.target.value)}
        />
      </label>

      <p className="text-xs text-zinc-500">The due date of each created task is its scheduled date.</p>

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={!valid}
          className="rounded-md bg-violet-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-violet-500 disabled:opacity-40"
        >
          Save
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-md px-4 py-1.5 text-sm text-zinc-400 hover:bg-zinc-800"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
