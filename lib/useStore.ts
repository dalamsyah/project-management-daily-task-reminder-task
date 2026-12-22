"use client";

import { useCallback, useEffect, useState } from "react";
import type { AppData, Group, Task } from "./types";
import { GROUP_COLORS } from "./types";
import { addDays } from "./date";

const KEY = "daily-task:v1";

const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);

const initial: AppData = {
  groups: [
    { id: "g-work", name: "Kerja", color: GROUP_COLORS[0] },
    { id: "g-personal", name: "Pribadi", color: GROUP_COLORS[3] },
  ],
  tasks: [],
};

export function useStore() {
  const [data, setData] = useState<AppData>(initial);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setData(JSON.parse(raw) as AppData);
    } catch {
      /* data rusak: pakai default */
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(KEY, JSON.stringify(data));
  }, [data, loaded]);

  // sinkron antar tab
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === KEY && e.newValue) setData(JSON.parse(e.newValue));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const addTask = useCallback(
    (t: Omit<Task, "id" | "createdAt" | "done" | "notified">) =>
      setData((d) => ({
        ...d,
        tasks: [
          { ...t, id: uid(), createdAt: Date.now(), done: false, notified: false },
          ...d.tasks,
        ],
      })),
    []
  );

  const updateTask = useCallback(
    (id: string, patch: Partial<Task>) =>
      setData((d) => ({
        ...d,
        tasks: d.tasks.map((t) => {
          if (t.id !== id) return t;
          const next = { ...t, ...patch };
          if ("due" in patch || "remindBefore" in patch) next.notified = false;
          return next;
        }),
      })),
    []
  );

  const toggleDone = useCallback(
    (id: string) =>
      setData((d) => ({
        ...d,
        tasks: d.tasks.map((t) => {
          if (t.id !== id) return t;
          // tugas berulang: geser ke jadwal berikutnya, bukan ditandai selesai
          if (!t.done && t.due && t.repeat !== "none") {
            return {
              ...t,
              due: addDays(t.due, t.repeat === "daily" ? 1 : 7),
              notified: false,
            };
          }
          return { ...t, done: !t.done };
        }),
      })),
    []
  );

  const deleteTask = useCallback(
    (id: string) =>
      setData((d) => ({ ...d, tasks: d.tasks.filter((t) => t.id !== id) })),
    []
  );

  const addGroup = useCallback(
    (name: string, color: string) =>
      setData((d) => ({ ...d, groups: [...d.groups, { id: uid(), name, color }] })),
    []
  );

  const updateGroup = useCallback(
    (id: string, patch: Partial<Group>) =>
      setData((d) => ({
        ...d,
        groups: d.groups.map((g) => (g.id === id ? { ...g, ...patch } : g)),
      })),
    []
  );

  const deleteGroup = useCallback(
    (id: string) =>
      setData((d) => ({
        groups: d.groups.filter((g) => g.id !== id),
        tasks: d.tasks.map((t) => (t.groupId === id ? { ...t, groupId: null } : t)),
      })),
    []
  );

  const markNotified = useCallback(
    (ids: string[]) =>
      setData((d) => ({
        ...d,
        tasks: d.tasks.map((t) => (ids.includes(t.id) ? { ...t, notified: true } : t)),
      })),
    []
  );

  return {
    data,
    loaded,
    addTask,
    updateTask,
    toggleDone,
    deleteTask,
    addGroup,
    updateGroup,
    deleteGroup,
    markNotified,
  };
}
