"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type {
  AppState,
  Group,
  Nav,
  Priority,
  RecurringTemplate,
  Task,
  ViewMode,
} from "./types";
import { GROUP_COLORS } from "./types";
import { defaultGroups, seedState } from "./seed";
import { between, byOrder, uid } from "./utils";
import { latestOccurrence } from "./recurring";

const KEY = "pm-clickup:v1";

export interface Filters {
  priority: Priority | "all";
  assignee: string | "all";
}

interface Store {
  state: AppState;
  loaded: boolean;
  // UI state (tidak disimpan)
  search: string;
  setSearch: (s: string) => void;
  filters: Filters;
  setFilters: (f: Filters) => void;
  openTaskId: string | null;
  setOpenTaskId: (id: string | null) => void;
  // aksi
  setNav: (n: Nav) => void;
  setView: (v: ViewMode) => void;
  addSpace: (name: string) => void;
  addProject: (spaceId: string, name: string) => void;
  deleteProject: (id: string) => void;
  addGroup: (projectId: string, name: string) => void;
  updateGroup: (id: string, patch: Partial<Group>) => void;
  deleteGroup: (id: string) => void;
  moveGroup: (id: string, newIndex: number) => void;
  addTask: (projectId: string, groupId: string, title: string) => string;
  updateTask: (id: string, patch: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  moveTask: (id: string, groupId: string, prevId?: string, nextId?: string) => void;
  addRecurring: (t: Omit<RecurringTemplate, "id" | "lastGenerated">) => void;
  updateRecurring: (id: string, patch: Partial<RecurringTemplate>) => void;
  deleteRecurring: (id: string) => void;
  runRecurring: () => void;
}

const Ctx = createContext<Store | null>(null);

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore harus dipakai di dalam StoreProvider");
  return s;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(seedState);
  const [loaded, setLoaded] = useState(false);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<Filters>({ priority: "all", assignee: "all" });
  const [openTaskId, setOpenTaskId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setState({ ...seedState(), ...(JSON.parse(raw) as AppState) });
    } catch {
      /* data rusak: pakai data awal */
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(KEY, JSON.stringify(state));
  }, [state, loaded]);

  const actions = useMemo(() => {
    const set = (f: (s: AppState) => AppState) => setState(f);
    const maxOrder = (items: { order: number }[]) => Math.max(0, ...items.map((i) => i.order));

    return {
      setNav: (nav: Nav) => set((s) => ({ ...s, nav })),
      setView: (view: ViewMode) => set((s) => ({ ...s, view })),

      addSpace: (name: string) =>
        set((s) => ({ ...s, spaces: [...s.spaces, { id: uid(), name }] })),

      addProject: (spaceId: string, name: string) => {
        const id = uid();
        set((s) => ({
          ...s,
          projects: [...s.projects, { id, spaceId, name }],
          groups: [...s.groups, ...defaultGroups(id)],
          nav: { type: "project", id },
        }));
      },

      deleteProject: (id: string) =>
        set((s) => ({
          ...s,
          projects: s.projects.filter((p) => p.id !== id),
          groups: s.groups.filter((g) => g.projectId !== id),
          tasks: s.tasks.filter((t) => t.projectId !== id),
          recurring: s.recurring.filter((r) => r.projectId !== id),
          nav: s.nav.type === "project" && s.nav.id === id ? { type: "home" } : s.nav,
        })),

      addGroup: (projectId: string, name: string) =>
        set((s) => {
          const mine = s.groups.filter((g) => g.projectId === projectId);
          return {
            ...s,
            groups: [
              ...s.groups,
              {
                id: uid(),
                projectId,
                name,
                color: GROUP_COLORS[mine.length % GROUP_COLORS.length],
                order: maxOrder(mine) + 1,
              },
            ],
          };
        }),

      updateGroup: (id: string, patch: Partial<Group>) =>
        set((s) => ({
          ...s,
          groups: s.groups.map((g) => (g.id === id ? { ...g, ...patch } : g)),
        })),

      deleteGroup: (id: string) =>
        set((s) => ({
          ...s,
          groups: s.groups.filter((g) => g.id !== id),
          tasks: s.tasks.filter((t) => t.groupId !== id),
          recurring: s.recurring.filter((r) => r.groupId !== id),
        })),

      moveGroup: (id: string, newIndex: number) =>
        set((s) => {
          const g = s.groups.find((x) => x.id === id);
          if (!g) return s;
          const list = s.groups
            .filter((x) => x.projectId === g.projectId && x.id !== id)
            .sort(byOrder);
          const i = Math.max(0, Math.min(newIndex, list.length));
          const order = between(list[i - 1]?.order, list[i]?.order);
          return { ...s, groups: s.groups.map((x) => (x.id === id ? { ...x, order } : x)) };
        }),

      addTask: (projectId: string, groupId: string, title: string) => {
        const id = uid();
        set((s) => ({
          ...s,
          tasks: [
            ...s.tasks,
            {
              id,
              projectId,
              groupId,
              title,
              description: "",
              priority: "none",
              assigneeId: null,
              due: null,
              subtasks: [],
              order: maxOrder(s.tasks.filter((t) => t.groupId === groupId)) + 1,
              createdAt: Date.now(),
            },
          ],
        }));
        return id;
      },

      updateTask: (id: string, patch: Partial<Task>) =>
        set((s) => ({
          ...s,
          tasks: s.tasks.map((t) => {
            if (t.id !== id) return t;
            const next = { ...t, ...patch };
            if (patch.groupId && patch.groupId !== t.groupId) {
              next.order = maxOrder(s.tasks.filter((x) => x.groupId === patch.groupId)) + 1;
            }
            return next;
          }),
        })),

      deleteTask: (id: string) =>
        set((s) => ({ ...s, tasks: s.tasks.filter((t) => t.id !== id) })),

      /** Pindahkan tugas ke grup, di antara dua tugas tetangga (id bisa kosong di ujung). */
      moveTask: (id: string, groupId: string, prevId?: string, nextId?: string) =>
        set((s) => {
          const prev = s.tasks.find((t) => t.id === prevId)?.order;
          const next = s.tasks.find((t) => t.id === nextId)?.order;
          const order = between(prev, next);
          return {
            ...s,
            tasks: s.tasks.map((t) => (t.id === id ? { ...t, groupId, order } : t)),
          };
        }),

      addRecurring: (t: Omit<RecurringTemplate, "id" | "lastGenerated">) =>
        set((s) => ({
          ...s,
          recurring: [...s.recurring, { ...t, id: uid(), lastGenerated: null }],
        })),

      updateRecurring: (id: string, patch: Partial<RecurringTemplate>) =>
        set((s) => ({
          ...s,
          recurring: s.recurring.map((r) => {
            if (r.id !== id) return r;
            const next = { ...r, ...patch };
            // jadwal diubah: hitung ulang dari awal agar tidak ada kemunculan yang terlewat
            const scheduleChanged =
              next.frequency !== r.frequency ||
              next.monthDay !== r.monthDay ||
              next.startDate !== r.startDate ||
              next.weekdays.join() !== r.weekdays.join();
            if (scheduleChanged) next.lastGenerated = null;
            return next;
          }),
        })),

      deleteRecurring: (id: string) =>
        set((s) => ({ ...s, recurring: s.recurring.filter((r) => r.id !== id) })),

      /** Buat tugas untuk template yang jatuh tempo. Aman dipanggil berulang kali. */
      runRecurring: () =>
        set((s) => {
          if (s.recurring.length === 0) return s;
          const today = new Date();
          let tasks = s.tasks;
          let changed = false;

          const recurring = s.recurring.map((r) => {
            if (!r.active) return r;
            const occ = latestOccurrence(r, today);
            if (!occ) return r;
            const groups = s.groups.filter((g) => g.projectId === r.projectId).sort(byOrder);
            const gid = groups.find((g) => g.id === r.groupId)?.id ?? groups[0]?.id;
            if (!gid) return r;

            changed = true;
            tasks = [
              ...tasks,
              {
                id: uid(),
                projectId: r.projectId,
                groupId: gid,
                title: r.title,
                description: r.description,
                priority: r.priority,
                assigneeId: r.assigneeId,
                due: occ,
                subtasks: r.subtasks.map((title) => ({ id: uid(), title, done: false })),
                order: maxOrder(tasks.filter((t) => t.groupId === gid)) + 1,
                createdAt: Date.now(),
                recurringId: r.id,
              },
            ];
            return { ...r, lastGenerated: occ };
          });

          return changed ? { ...s, tasks, recurring } : s;
        }),
    };
  }, []);

  // Buat tugas berulang saat aplikasi dibuka, tiap menit, dan saat tab kembali aktif
  const { runRecurring } = actions;
  useEffect(() => {
    if (!loaded) return;
    runRecurring();
    const i = setInterval(runRecurring, 60000);
    const onVisible = () => document.visibilityState === "visible" && runRecurring();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(i);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [loaded, runRecurring]);

  const value: Store = {
    state,
    loaded,
    search,
    setSearch,
    filters,
    setFilters,
    openTaskId,
    setOpenTaskId,
    ...actions,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** Tugas pada sebuah project setelah filter dan pencarian, terurut. */
export function useProjectTasks(projectId: string): Task[] {
  const { state, search, filters } = useStore();
  return useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.tasks
      .filter((t) => t.projectId === projectId)
      .filter((t) => !q || t.title.toLowerCase().includes(q))
      .filter((t) => filters.priority === "all" || t.priority === filters.priority)
      .filter((t) => filters.assignee === "all" || t.assigneeId === filters.assignee)
      .sort(byOrder);
  }, [state.tasks, projectId, search, filters]);
}

export function useProjectGroups(projectId: string): Group[] {
  const { state } = useStore();
  return useMemo(
    () => state.groups.filter((g) => g.projectId === projectId).sort(byOrder),
    [state.groups, projectId]
  );
}
