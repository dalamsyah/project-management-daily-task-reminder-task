"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Repo } from "./repo";
import type { AppData, Task } from "./types";
import { addDays } from "./date";

const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);

/** Hitung nilai order di antara dua tetangga, supaya tidak perlu menulis ulang semua item. */
function between(prev?: number, next?: number): number {
  if (prev === undefined && next === undefined) return 1;
  if (prev === undefined) return next! - 1;
  if (next === undefined) return prev + 1;
  return (prev + next) / 2;
}

const byOrder = <T extends { order: number }>(a: T, b: T) => a.order - b.order;

export type TaskDraft = Pick<
  Task,
  "title" | "notes" | "columnId" | "due" | "remindBefore" | "repeat"
>;

export function useBoard(repo: Repo) {
  const [data, setData] = useState<AppData>({ columns: [], tasks: [] });
  const [loaded, setLoaded] = useState(false);
  const ref = useRef(data);
  ref.current = data;

  useEffect(() => {
    setLoaded(false);
    return repo.subscribe((d) => {
      setData(d);
      setLoaded(true);
    });
  }, [repo]);

  const columns = useMemo(() => [...data.columns].sort(byOrder), [data.columns]);
  const tasksByColumn = useMemo(() => {
    const m: Record<string, Task[]> = {};
    columns.forEach((c) => (m[c.id] = []));
    [...data.tasks].sort(byOrder).forEach((t) => (m[t.columnId] ??= []).push(t));
    return m;
  }, [columns, data.tasks]);

  const addColumn = useCallback(
    (name: string, color: string) => {
      const max = Math.max(0, ...ref.current.columns.map((c) => c.order));
      repo.saveColumn({ id: uid(), name, color, order: max + 1 });
    },
    [repo]
  );

  const updateColumn = useCallback(
    (id: string, patch: { name?: string; color?: string }) => {
      const c = ref.current.columns.find((x) => x.id === id);
      if (c) repo.saveColumn({ ...c, ...patch });
    },
    [repo]
  );

  const deleteColumn = useCallback(
    (id: string) => {
      ref.current.tasks.filter((t) => t.columnId === id).forEach((t) => repo.deleteTask(t.id));
      repo.deleteColumn(id);
    },
    [repo]
  );

  /** Pindahkan kolom ke posisi newIndex (semantik arrayMove). */
  const moveColumn = useCallback(
    (id: string, newIndex: number) => {
      const c = ref.current.columns.find((x) => x.id === id);
      if (!c) return;
      const list = [...ref.current.columns].sort(byOrder).filter((x) => x.id !== id);
      const i = Math.max(0, Math.min(newIndex, list.length));
      repo.saveColumn({ ...c, order: between(list[i - 1]?.order, list[i]?.order) });
    },
    [repo]
  );

  const addTask = useCallback(
    (d: TaskDraft) => {
      const max = Math.max(
        0,
        ...ref.current.tasks.filter((t) => t.columnId === d.columnId).map((t) => t.order)
      );
      repo.saveTask({
        ...d,
        id: uid(),
        order: max + 1,
        notified: false,
        done: false,
        createdAt: Date.now(),
      });
    },
    [repo]
  );

  const updateTask = useCallback(
    (id: string, patch: Partial<Task>) => {
      const t = ref.current.tasks.find((x) => x.id === id);
      if (!t) return;
      const next = { ...t, ...patch };
      if (patch.due !== undefined || patch.remindBefore !== undefined) next.notified = false;
      if (patch.columnId && patch.columnId !== t.columnId) {
        const max = Math.max(
          0,
          ...ref.current.tasks.filter((x) => x.columnId === patch.columnId).map((x) => x.order)
        );
        next.order = max + 1;
      }
      repo.saveTask(next);
    },
    [repo]
  );

  /** Pindahkan tugas ke kolom toColumnId pada posisi toIndex. */
  const moveTask = useCallback(
    (id: string, toColumnId: string, toIndex: number) => {
      const t = ref.current.tasks.find((x) => x.id === id);
      if (!t) return;
      const list = ref.current.tasks
        .filter((x) => x.columnId === toColumnId && x.id !== id)
        .sort(byOrder);
      const i = Math.max(0, Math.min(toIndex, list.length));
      repo.saveTask({
        ...t,
        columnId: toColumnId,
        order: between(list[i - 1]?.order, list[i]?.order),
      });
    },
    [repo]
  );

  const toggleDone = useCallback(
    (id: string) => {
      const t = ref.current.tasks.find((x) => x.id === id);
      if (!t) return;
      // tugas berulang: geser ke jadwal berikutnya, bukan ditandai selesai
      if (!t.done && t.due && t.repeat !== "none") {
        repo.saveTask({
          ...t,
          due: addDays(t.due, t.repeat === "daily" ? 1 : 7),
          notified: false,
        });
      } else {
        repo.saveTask({ ...t, done: !t.done });
      }
    },
    [repo]
  );

  const deleteTask = useCallback((id: string) => repo.deleteTask(id), [repo]);

  const markNotified = useCallback(
    (ids: string[]) => {
      ref.current.tasks
        .filter((t) => ids.includes(t.id))
        .forEach((t) => repo.saveTask({ ...t, notified: true }));
    },
    [repo]
  );

  return {
    loaded,
    columns,
    tasks: data.tasks,
    tasksByColumn,
    addColumn,
    updateColumn,
    deleteColumn,
    moveColumn,
    addTask,
    updateTask,
    moveTask,
    toggleDone,
    deleteTask,
    markNotified,
  };
}
