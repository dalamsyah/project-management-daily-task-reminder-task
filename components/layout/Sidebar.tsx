"use client";

import { useState } from "react";
import {
  CheckSquare,
  ChevronDown,
  ChevronRight,
  Home,
  Inbox,
  ListTodo,
  Plus,
  Trash2,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export default function Sidebar() {
  const s = useStore();
  const { nav } = s.state;
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const navItem = (type: "home" | "inbox" | "mytasks", label: string, Icon: typeof Home) => (
    <button
      onClick={() => s.setNav({ type })}
      className={cn(
        "flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-sm",
        nav.type === type
          ? "bg-violet-600/20 text-violet-300"
          : "text-zinc-300 hover:bg-zinc-800"
      )}
    >
      <Icon size={16} />
      {label}
    </button>
  );

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-zinc-800 bg-zinc-950">
      <div className="flex items-center gap-2.5 border-b border-zinc-800 px-4 py-3">
        <span className="flex h-7 w-7 items-center justify-center rounded-md bg-violet-600 text-sm font-bold text-white">
          D
        </span>
        <span className="truncate text-sm font-semibold">Dimas&apos;s Workspace</span>
      </div>

      <nav className="space-y-0.5 px-2 py-3">
        {navItem("home", "Home", Home)}
        {navItem("inbox", "Inbox", Inbox)}
        {navItem("mytasks", "My Tasks", CheckSquare)}
      </nav>

      <div className="flex items-center justify-between px-4 pb-1 pt-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
          Spaces
        </span>
        <button
          title="New space"
          onClick={() => {
            const name = prompt("Space name")?.trim();
            if (name) s.addSpace(name);
          }}
          className="rounded p-0.5 text-zinc-500 hover:bg-zinc-800 hover:text-zinc-200"
        >
          <Plus size={14} />
        </button>
      </div>

      <div className="flex-1 space-y-1 overflow-y-auto px-2 pb-4">
        {s.state.spaces.map((space) => {
          const projects = s.state.projects.filter((p) => p.spaceId === space.id);
          const isCollapsed = collapsed[space.id];
          return (
            <div key={space.id}>
              <div className="group flex items-center rounded-md hover:bg-zinc-800/60">
                <button
                  onClick={() => setCollapsed({ ...collapsed, [space.id]: !isCollapsed })}
                  className="flex flex-1 items-center gap-2 px-2 py-1.5 text-sm text-zinc-200"
                >
                  {isCollapsed ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
                  <span className="flex h-5 w-5 items-center justify-center rounded bg-emerald-600 text-[11px] font-bold text-white">
                    {space.name[0]?.toUpperCase()}
                  </span>
                  <span className="truncate">{space.name}</span>
                </button>
                <button
                  title="New project"
                  onClick={() => {
                    const name = prompt("Project name")?.trim();
                    if (name) s.addProject(space.id, name);
                  }}
                  className="mr-1 rounded p-0.5 text-zinc-500 opacity-0 hover:bg-zinc-700 hover:text-zinc-200 group-hover:opacity-100"
                >
                  <Plus size={14} />
                </button>
              </div>

              {!isCollapsed &&
                projects.map((p) => {
                  const active = nav.type === "project" && nav.id === p.id;
                  return (
                    <div
                      key={p.id}
                      className={cn(
                        "group ml-4 flex items-center rounded-md",
                        active ? "bg-violet-600/20" : "hover:bg-zinc-800/60"
                      )}
                    >
                      <button
                        onClick={() => s.setNav({ type: "project", id: p.id })}
                        className={cn(
                          "flex flex-1 items-center gap-2 px-2 py-1.5 text-sm",
                          active ? "text-violet-300" : "text-zinc-300"
                        )}
                      >
                        <ListTodo size={14} />
                        <span className="truncate">{p.name}</span>
                      </button>
                      <button
                        title="Delete project"
                        onClick={() => {
                          if (confirm(`Delete project "${p.name}" and all its tasks?`))
                            s.deleteProject(p.id);
                        }}
                        className="mr-1 rounded p-0.5 text-zinc-500 opacity-0 hover:text-red-400 group-hover:opacity-100"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  );
                })}
            </div>
          );
        })}
      </div>
    </aside>
  );
}
