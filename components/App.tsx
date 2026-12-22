"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useStore } from "@/lib/useStore";
import { GROUP_COLORS, type Task } from "@/lib/types";
import { dayKey, parseLocal } from "@/lib/date";
import TaskForm from "./TaskForm";
import TaskItem from "./TaskItem";

type View = "today" | "upcoming" | "overdue" | "all" | "done";

const VIEWS: { id: View; label: string }[] = [
  { id: "today", label: "Hari ini" },
  { id: "upcoming", label: "Mendatang" },
  { id: "overdue", label: "Terlambat" },
  { id: "all", label: "Semua" },
  { id: "done", label: "Selesai" },
];

function matches(t: Task, view: View, now: Date): boolean {
  if (view === "done") return t.done;
  if (t.done) return false;
  if (view === "all") return true;
  if (!t.due) return false;
  const due = parseLocal(t.due);
  const isToday = dayKey(due) === dayKey(now);
  if (view === "today") return isToday;
  if (view === "overdue") return due.getTime() < now.getTime() && !isToday;
  return due.getTime() > now.getTime() && !isToday; // upcoming
}

export default function App() {
  const s = useStore();
  const [view, setView] = useState<View>("today");
  const [groupFilter, setGroupFilter] = useState<string | null>(null);
  const [now, setNow] = useState(() => new Date());
  const [alerts, setAlerts] = useState<{ id: string; title: string }[]>([]);
  const [perm, setPerm] = useState<NotificationPermission | "unsupported">("default");
  const [newGroup, setNewGroup] = useState("");
  const [newColor, setNewColor] = useState(GROUP_COLORS[4]);
  const tasksRef = useRef(s.data.tasks);
  tasksRef.current = s.data.tasks;

  useEffect(() => {
    setPerm("Notification" in window ? Notification.permission : "unsupported");
  }, []);

  // Cek pengingat tiap 15 detik selama tab terbuka
  useEffect(() => {
    if (!s.loaded) return;
    const check = () => {
      const n = new Date();
      setNow(n);
      const due = tasksRef.current.filter(
        (t) =>
          !t.done &&
          !t.notified &&
          t.due &&
          t.remindBefore !== null &&
          parseLocal(t.due).getTime() - t.remindBefore * 60000 <= n.getTime()
      );
      if (due.length === 0) return;
      s.markNotified(due.map((t) => t.id));
      setAlerts((a) => [...a, ...due.map((t) => ({ id: t.id, title: t.title }))]);
      if ("Notification" in window && Notification.permission === "granted") {
        due.forEach((t) => new Notification("Pengingat tugas", { body: t.title }));
      }
    };
    check();
    const i = setInterval(check, 15000);
    return () => clearInterval(i);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.loaded]);

  const visible = useMemo(
    () =>
      s.data.tasks
        .filter((t) => matches(t, view, now))
        .filter((t) => groupFilter === null || t.groupId === groupFilter)
        .sort((a, b) => {
          if (a.due && b.due) return a.due.localeCompare(b.due);
          if (a.due) return -1;
          if (b.due) return 1;
          return b.createdAt - a.createdAt;
        }),
    [s.data.tasks, view, groupFilter, now]
  );

  const count = (v: View) =>
    s.data.tasks.filter(
      (t) => matches(t, v, now) && (groupFilter === null || t.groupId === groupFilter)
    ).length;

  if (!s.loaded) return null;

  return (
    <div className="mx-auto max-w-5xl p-4 md:p-8">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">Daily Task</h1>
        {perm === "default" && (
          <button
            onClick={() => Notification.requestPermission().then(setPerm)}
            className="rounded-lg bg-amber-100 px-3 py-1.5 text-sm text-amber-800 hover:bg-amber-200"
          >
            🔔 Aktifkan notifikasi browser
          </button>
        )}
        {perm === "denied" && (
          <span className="text-sm text-slate-500">
            Notifikasi diblokir di browser. Pengingat hanya tampil di halaman.
          </span>
        )}
      </header>

      {alerts.length > 0 && (
        <div className="mb-4 space-y-2">
          {alerts.map((a, i) => (
            <div
              key={a.id + i}
              className="flex items-center justify-between rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-sm"
            >
              <span>
                🔔 <strong>{a.title}</strong>
              </span>
              <button
                onClick={() => setAlerts((x) => x.filter((_, j) => j !== i))}
                className="text-slate-500 hover:text-slate-800"
              >
                Tutup
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-[220px_1fr]">
        <aside className="space-y-6">
          <nav className="space-y-1">
            {VIEWS.map((v) => (
              <button
                key={v.id}
                onClick={() => setView(v.id)}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm ${
                  view === v.id
                    ? "bg-indigo-600 text-white"
                    : "text-slate-700 hover:bg-slate-200"
                }`}
              >
                <span>{v.label}</span>
                <span className="text-xs opacity-80">{count(v.id)}</span>
              </button>
            ))}
          </nav>

          <div>
            <h2 className="mb-2 px-3 text-xs font-semibold uppercase text-slate-500">
              Grup
            </h2>
            <button
              onClick={() => setGroupFilter(null)}
              className={`mb-1 w-full rounded-lg px-3 py-2 text-left text-sm ${
                groupFilter === null ? "bg-slate-200 font-medium" : "hover:bg-slate-200"
              }`}
            >
              Semua grup
            </button>
            {s.data.groups.map((g) => (
              <div key={g.id} className="group flex items-center">
                <button
                  onClick={() => setGroupFilter(g.id)}
                  className={`flex flex-1 items-center gap-2 rounded-lg px-3 py-2 text-left text-sm ${
                    groupFilter === g.id ? "bg-slate-200 font-medium" : "hover:bg-slate-200"
                  }`}
                >
                  <span className="h-3 w-3 rounded-full" style={{ background: g.color }} />
                  <span className="truncate">{g.name}</span>
                </button>
                <button
                  title="Ganti nama"
                  onClick={() => {
                    const name = prompt("Nama grup", g.name)?.trim();
                    if (name) s.updateGroup(g.id, { name });
                  }}
                  className="px-1 text-slate-400 hover:text-slate-700"
                >
                  ✎
                </button>
                <button
                  title="Hapus grup"
                  onClick={() => {
                    if (confirm(`Hapus grup "${g.name}"? Tugasnya tetap ada tanpa grup.`)) {
                      if (groupFilter === g.id) setGroupFilter(null);
                      s.deleteGroup(g.id);
                    }
                  }}
                  className="px-1 text-slate-400 hover:text-red-600"
                >
                  ✕
                </button>
              </div>
            ))}
            <form
              className="mt-2 flex items-center gap-1 px-1"
              onSubmit={(e) => {
                e.preventDefault();
                if (!newGroup.trim()) return;
                s.addGroup(newGroup.trim(), newColor);
                setNewGroup("");
              }}
            >
              <select
                value={newColor}
                onChange={(e) => setNewColor(e.target.value)}
                className="h-8 w-10 rounded border border-slate-300 bg-white text-xs"
                style={{ color: newColor }}
                aria-label="Warna grup"
              >
                {GROUP_COLORS.map((c) => (
                  <option key={c} value={c} style={{ color: c }}>
                    ●
                  </option>
                ))}
              </select>
              <input
                value={newGroup}
                onChange={(e) => setNewGroup(e.target.value)}
                placeholder="Grup baru"
                className="min-w-0 flex-1 rounded border border-slate-300 px-2 py-1 text-sm outline-none focus:border-indigo-500"
              />
              <button className="rounded bg-slate-800 px-2 py-1 text-sm text-white">+</button>
            </form>
          </div>
        </aside>

        <main className="space-y-4">
          <section className="rounded-xl border border-slate-200 bg-white p-4">
            <TaskForm
              groups={s.data.groups}
              defaultGroupId={groupFilter}
              submitLabel="Tambah tugas"
              onSubmit={(d) => s.addTask(d)}
            />
          </section>

          {visible.length === 0 ? (
            <p className="py-10 text-center text-slate-400">Tidak ada tugas di sini.</p>
          ) : (
            <ul className="space-y-2">
              {visible.map((t) => (
                <TaskItem
                  key={t.id}
                  task={t}
                  groups={s.data.groups}
                  onToggle={() => s.toggleDone(t.id)}
                  onDelete={() => s.deleteTask(t.id)}
                  onUpdate={(d) => s.updateTask(t.id, d)}
                />
              ))}
            </ul>
          )}
        </main>
      </div>
    </div>
  );
}
