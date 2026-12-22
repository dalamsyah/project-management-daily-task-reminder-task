"use client";

import { useEffect, useRef, useState } from "react";
import type { Repo } from "@/lib/repo";
import type { Task } from "@/lib/types";
import { parseLocal } from "@/lib/date";
import { useBoard } from "@/lib/useBoard";
import Board from "./Board";
import TaskForm from "./TaskForm";

type Modal = { mode: "new"; columnId: string } | { mode: "edit"; task: Task } | null;

export default function Workspace({
  repo,
  right,
  banner,
}: {
  repo: Repo;
  right?: React.ReactNode;
  banner?: React.ReactNode;
}) {
  const b = useBoard(repo);
  const [modal, setModal] = useState<Modal>(null);
  const [alerts, setAlerts] = useState<{ id: string; title: string }[]>([]);
  const [perm, setPerm] = useState<NotificationPermission | "unsupported">("default");
  const tasksRef = useRef(b.tasks);
  tasksRef.current = b.tasks;
  const markRef = useRef(b.markNotified);
  markRef.current = b.markNotified;

  useEffect(() => {
    setPerm("Notification" in window ? Notification.permission : "unsupported");
  }, []);

  // Cek pengingat tiap 15 detik selama tab terbuka
  useEffect(() => {
    if (!b.loaded) return;
    const check = () => {
      const now = Date.now();
      const due = tasksRef.current.filter(
        (t) =>
          !t.done &&
          !t.notified &&
          t.due &&
          t.remindBefore !== null &&
          parseLocal(t.due).getTime() - t.remindBefore * 60000 <= now
      );
      if (due.length === 0) return;
      markRef.current(due.map((t) => t.id));
      setAlerts((a) => [...a, ...due.map((t) => ({ id: t.id, title: t.title }))]);
      if ("Notification" in window && Notification.permission === "granted") {
        due.forEach((t) => new Notification("Pengingat tugas", { body: t.title }));
      }
    };
    check();
    const i = setInterval(check, 15000);
    return () => clearInterval(i);
  }, [b.loaded]);

  if (!b.loaded) return <p className="p-8 text-slate-400">Memuat...</p>;

  return (
    <div className="p-4 md:p-6">
      <header className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">Daily Task</h1>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          {perm === "default" && (
            <button
              onClick={() => Notification.requestPermission().then(setPerm)}
              className="rounded-lg bg-amber-100 px-3 py-1.5 text-amber-800 hover:bg-amber-200"
            >
              🔔 Aktifkan notifikasi browser
            </button>
          )}
          {perm === "denied" && (
            <span className="text-slate-500">Notifikasi diblokir browser.</span>
          )}
          {right}
        </div>
      </header>

      {banner}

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

      <Board
        columns={b.columns}
        tasks={b.tasks}
        tasksByColumn={b.tasksByColumn}
        onMoveTask={b.moveTask}
        onMoveColumn={b.moveColumn}
        onAddTask={(columnId) => setModal({ mode: "new", columnId })}
        onEditTask={(task) => setModal({ mode: "edit", task })}
        onToggle={b.toggleDone}
        onUpdateColumn={b.updateColumn}
        onDeleteColumn={b.deleteColumn}
        onAddColumn={b.addColumn}
      />

      {modal && b.columns.length > 0 && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4 pt-16"
          onMouseDown={(e) => e.target === e.currentTarget && setModal(null)}
        >
          <div className="w-full max-w-lg rounded-xl bg-white p-5 shadow-xl">
            <h2 className="mb-3 text-lg font-semibold">
              {modal.mode === "new" ? "Tugas baru" : "Ubah tugas"}
            </h2>
            <TaskForm
              columns={b.columns}
              initial={modal.mode === "edit" ? modal.task : undefined}
              defaultColumnId={modal.mode === "new" ? modal.columnId : modal.task.columnId}
              submitLabel={modal.mode === "new" ? "Tambah" : "Simpan"}
              onSubmit={(d) => {
                if (modal.mode === "new") b.addTask(d);
                else b.updateTask(modal.task.id, d);
                setModal(null);
              }}
              onCancel={() => setModal(null)}
              onDelete={
                modal.mode === "edit"
                  ? () => {
                      if (confirm(`Hapus "${modal.task.title}"?`)) {
                        b.deleteTask(modal.task.id);
                        setModal(null);
                      }
                    }
                  : undefined
              }
            />
          </div>
        </div>
      )}
    </div>
  );
}
