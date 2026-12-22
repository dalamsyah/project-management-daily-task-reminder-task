"use client";

import { useState } from "react";
import type { Group, Repeat, Task } from "@/lib/types";

export type TaskDraft = Pick<
  Task,
  "title" | "notes" | "groupId" | "due" | "remindBefore" | "repeat"
>;

const REMIND_OPTIONS: { label: string; value: number | null }[] = [
  { label: "Tanpa pengingat", value: null },
  { label: "Tepat waktu", value: 0 },
  { label: "5 menit sebelum", value: 5 },
  { label: "15 menit sebelum", value: 15 },
  { label: "1 jam sebelum", value: 60 },
  { label: "1 hari sebelum", value: 1440 },
];

interface Props {
  groups: Group[];
  initial?: TaskDraft;
  defaultGroupId?: string | null;
  submitLabel: string;
  onSubmit: (d: TaskDraft) => void;
  onCancel?: () => void;
}

const input =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200";

export default function TaskForm({
  groups,
  initial,
  defaultGroupId = null,
  submitLabel,
  onSubmit,
  onCancel,
}: Props) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [groupId, setGroupId] = useState<string | null>(
    initial ? initial.groupId : defaultGroupId
  );
  const [due, setDue] = useState(initial?.due ?? "");
  const [remindBefore, setRemindBefore] = useState<number | null>(
    initial?.remindBefore ?? null
  );
  const [repeat, setRepeat] = useState<Repeat>(initial?.repeat ?? "none");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSubmit({
      title: title.trim(),
      notes: notes.trim(),
      groupId,
      due: due || null,
      remindBefore: due ? remindBefore : null,
      repeat: due ? repeat : "none",
    });
    if (!initial) {
      setTitle("");
      setNotes("");
      setDue("");
      setRemindBefore(null);
      setRepeat("none");
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <input
        className={input}
        placeholder="Tugas baru..."
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        autoFocus={!!initial}
      />
      <textarea
        className={input}
        placeholder="Catatan (opsional)"
        rows={2}
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
      />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <select
          className={input}
          value={groupId ?? ""}
          onChange={(e) => setGroupId(e.target.value || null)}
        >
          <option value="">Tanpa grup</option>
          {groups.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
        <input
          type="datetime-local"
          className={input}
          value={due}
          onChange={(e) => setDue(e.target.value)}
        />
        <select
          className={input}
          disabled={!due}
          value={remindBefore === null ? "" : String(remindBefore)}
          onChange={(e) =>
            setRemindBefore(e.target.value === "" ? null : Number(e.target.value))
          }
        >
          {REMIND_OPTIONS.map((o) => (
            <option key={o.label} value={o.value === null ? "" : String(o.value)}>
              {o.label}
            </option>
          ))}
        </select>
        <select
          className={input}
          disabled={!due}
          value={repeat}
          onChange={(e) => setRepeat(e.target.value as Repeat)}
        >
          <option value="none">Tidak berulang</option>
          <option value="daily">Setiap hari</option>
          <option value="weekly">Setiap minggu</option>
        </select>
      </div>
      <div className="flex gap-2">
        <button
          type="submit"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          {submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100"
          >
            Batal
          </button>
        )}
      </div>
    </form>
  );
}
