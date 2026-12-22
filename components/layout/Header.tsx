"use client";

import { useEffect, useRef, useState } from "react";
import {
  ChevronRight,
  Filter,
  LayoutGrid,
  List,
  Plus,
  Repeat,
  Search,
  Table2,
  X,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { MEMBERS, PRIORITIES, type ViewMode } from "@/lib/types";
import { cn } from "@/lib/utils";
import RecurringModal from "../task/RecurringModal";

const TABS: { id: ViewMode; label: string; Icon: typeof List }[] = [
  { id: "list", label: "List", Icon: List },
  { id: "board", label: "Board", Icon: LayoutGrid },
  { id: "table", label: "Table", Icon: Table2 },
];

const select =
  "w-full rounded-md border border-zinc-700 bg-zinc-800 px-2 py-1.5 text-sm text-zinc-100 outline-none focus:border-violet-500";

export default function Header() {
  const s = useStore();
  const { nav, view } = s.state;
  const project = nav.type === "project" ? s.state.projects.find((p) => p.id === nav.id) : null;
  const space = project ? s.state.spaces.find((x) => x.id === project.spaceId) : null;

  const [filterOpen, setFilterOpen] = useState(false);
  const [recurringOpen, setRecurringOpen] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(e.target as Node)) setFilterOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const activeFilters =
    (s.filters.priority !== "all" ? 1 : 0) + (s.filters.assignee !== "all" ? 1 : 0);

  const addTask = () => {
    if (!project) return;
    const first = s.state.groups
      .filter((g) => g.projectId === project.id)
      .sort((a, b) => a.order - b.order)[0];
    if (!first) return alert("Add a group first.");
    const id = s.addTask(project.id, first.id, "New task");
    s.setOpenTaskId(id);
  };

  const title =
    project?.name ??
    (nav.type === "home" ? "Home" : nav.type === "inbox" ? "Inbox" : "My Tasks");

  return (
    <header className="border-b border-zinc-800 bg-zinc-900">
      <div className="flex items-center gap-1.5 px-5 pt-3 text-sm">
        {space && (
          <>
            <span className="text-zinc-400">{space.name}</span>
            <ChevronRight size={14} className="text-zinc-600" />
          </>
        )}
        <span className="font-semibold text-zinc-100">{title}</span>
      </div>

      {project && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 pb-2 pt-2">
          <div className="flex items-center gap-1">
            {TABS.map(({ id, label, Icon }) => (
              <button
                key={id}
                onClick={() => s.setView(id)}
                className={cn(
                  "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm",
                  view === id
                    ? "bg-zinc-800 text-white"
                    : "text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-200"
                )}
              >
                <Icon size={15} />
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div ref={filterRef} className="relative">
              <button
                onClick={() => setFilterOpen((v) => !v)}
                className={cn(
                  "flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm",
                  activeFilters
                    ? "border-violet-500 text-violet-300"
                    : "border-zinc-700 text-zinc-300 hover:bg-zinc-800"
                )}
              >
                <Filter size={14} />
                Filter{activeFilters > 0 && ` (${activeFilters})`}
              </button>
              {filterOpen && (
                <div className="absolute right-0 z-30 mt-2 w-60 space-y-3 rounded-lg border border-zinc-700 bg-zinc-900 p-3 shadow-xl">
                  <label className="block text-xs text-zinc-400">
                    Priority
                    <select
                      className={cn(select, "mt-1")}
                      value={s.filters.priority}
                      onChange={(e) =>
                        s.setFilters({ ...s.filters, priority: e.target.value as never })
                      }
                    >
                      <option value="all">All</option>
                      {PRIORITIES.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block text-xs text-zinc-400">
                    Assignee
                    <select
                      className={cn(select, "mt-1")}
                      value={s.filters.assignee}
                      onChange={(e) => s.setFilters({ ...s.filters, assignee: e.target.value })}
                    >
                      <option value="all">All</option>
                      {MEMBERS.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  {activeFilters > 0 && (
                    <button
                      onClick={() => s.setFilters({ priority: "all", assignee: "all" })}
                      className="text-xs text-violet-300 hover:underline"
                    >
                      Clear filters
                    </button>
                  )}
                </div>
              )}
            </div>

            <button
              onClick={() => setRecurringOpen(true)}
              className="flex items-center gap-1.5 rounded-md border border-zinc-700 px-3 py-1.5 text-sm text-zinc-300 hover:bg-zinc-800"
            >
              <Repeat size={14} />
              Recurring
            </button>

            <div className="relative">
              <Search size={14} className="absolute left-2.5 top-2.5 text-zinc-500" />
              <input
                value={s.search}
                onChange={(e) => s.setSearch(e.target.value)}
                placeholder="Search tasks"
                className="w-48 rounded-md border border-zinc-700 bg-zinc-800 py-1.5 pl-8 pr-7 text-sm outline-none placeholder:text-zinc-500 focus:border-violet-500"
              />
              {s.search && (
                <button
                  onClick={() => s.setSearch("")}
                  className="absolute right-2 top-2 text-zinc-500 hover:text-zinc-200"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <button
              onClick={addTask}
              className="flex items-center gap-1.5 rounded-md bg-violet-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-violet-500"
            >
              <Plus size={15} />
              Add Task
            </button>
          </div>
        </div>
      )}
      {!project && <div className="pb-3" />}
      {project && recurringOpen && (
        <RecurringModal projectId={project.id} onClose={() => setRecurringOpen(false)} />
      )}
    </header>
  );
}
