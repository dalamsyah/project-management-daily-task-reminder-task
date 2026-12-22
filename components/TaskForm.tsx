"use client";

import { useState } from "react";
import type { Column, Repeat } from "@/lib/types";
import type { TaskDraft } from "@/lib/useBoard";

const REMIND_OPTIONS: { label: string; value: number | null }[] = [
  { label: "Tanpa pengingat", value: null },
  { label: "Tepat waktu", value: 0 },
  { label: "5 menit sebelum", value: 5 },
  { label: "15 menit sebelum", value: 15 },
  { label: "1 jam sebelum", value: 60 },
  { label: "1 hari sebelum", value: 1440 },
];

interface Props {
  columns: Column[];
  initial?: TaskDraft;
  defaultColumnId: string;
  submitLabel: string;
  onSubmit: (d: TaskDraft) => void;
  onCancel: () => void;
  onDelete?: () => void;
}

const input =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 disabled:bg-slate-100 disabled:text-slate-400";

export default function TaskForm({
  columns,
  initial,
  defaultColumnId,
  submitLabel,
  onSubmit,
  onCancel,
  onDelete,
}: Props) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [columnId, setColumnId] = useState(initial?.columnId ?? defaultColumnId);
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
      columnId,
      due: due || null,
      remindBefore: due ? remindBefore : null,
      repeat: due ? repeat : "none",
    });
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <input
        className={input}
        placeholder="Judul tugas"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        autoFocus
      />
      <textarea
        className={input}
        placeholder="Catatan (opsional)"
        rows={3}
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
      />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <select className={input} value={columnId} onChange={(e) => setColumnId(e.target.value)}>
          {columns.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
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
      <div className="flex items-center gap-2">
        <button
          type="submit"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          {submitLabel}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100"
        >
          Batal
        </button>
        {onDelete && (
          <button
            type="button"
            onClick={onDelete}
            className="ml-auto rounded-lg px-4 py-2 text-sm text-red-600 hover:bg-red-50"
          >
            Hapus
          </button>
        )}
      </div>
    </form>
  );
}
