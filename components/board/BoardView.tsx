"use client";

import { useState } from "react";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  closestCenter,
  pointerWithin,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  horizontalListSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Calendar, Pencil, Plus, Repeat, Trash2 } from "lucide-react";
import { useProjectGroups, useProjectTasks, useStore } from "@/lib/store";
import type { Group, Task } from "@/lib/types";
import { cn, formatDue, isOverdue } from "@/lib/utils";
import { Avatar, PriorityFlag } from "../ui";

const COL = "col:";
const isCol = (id: unknown) => String(id).startsWith(COL);

const collision: CollisionDetection = (args) => {
  const colsOnly = {
    ...args,
    droppableContainers: args.droppableContainers.filter((c) => isCol(c.id)),
  };
  if (isCol(args.active.id)) return closestCenter(colsOnly);
  const hits = pointerWithin(args);
  const taskHits = hits.filter((h) => !isCol(h.id));
  if (taskHits.length) return [taskHits[0]];
  if (hits.length) return hits;
  return closestCenter(colsOnly);
};

export default function BoardView({ projectId }: { projectId: string }) {
  const s = useStore();
  const groups = useProjectGroups(projectId);
  const tasks = useProjectTasks(projectId);
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [activeGroup, setActiveGroup] = useState<Group | null>(null);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");

  const byGroup: Record<string, Task[]> = {};
  groups.forEach((g) => (byGroup[g.id] = []));
  tasks.forEach((t) => byGroup[t.groupId]?.push(t));

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const onDragStart = (e: DragStartEvent) => {
    const id = String(e.active.id);
    if (isCol(id)) setActiveGroup(groups.find((g) => COL + g.id === id) ?? null);
    else setActiveTask(tasks.find((t) => t.id === id) ?? null);
  };

  const onDragEnd = (e: DragEndEvent) => {
    setActiveTask(null);
    setActiveGroup(null);
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const aid = String(active.id);
    const oid = String(over.id);

    if (isCol(aid)) {
      if (isCol(oid)) {
        s.moveGroup(aid.slice(COL.length), groups.map((g) => COL + g.id).indexOf(oid));
      }
      return;
    }

    const activeT = tasks.find((t) => t.id === aid);
    if (!activeT) return;

    let groupId: string;
    let idx: number; // posisi sisip pada daftar tanpa tugas yang digeser
    if (isCol(oid)) {
      groupId = oid.slice(COL.length);
      idx = (byGroup[groupId] ?? []).filter((t) => t.id !== aid).length;
    } else {
      const overT = tasks.find((t) => t.id === oid);
      if (!overT) return;
      groupId = overT.groupId;
      const full = byGroup[groupId] ?? [];
      idx = full.findIndex((t) => t.id === oid);
      if (activeT.groupId !== groupId) {
        const a = active.rect.current.translated;
        if (a && a.top + a.height / 2 > over.rect.top + over.rect.height / 2) idx += 1;
      }
    }
    const list = (byGroup[groupId] ?? []).filter((t) => t.id !== aid);
    const i = Math.max(0, Math.min(idx, list.length));
    s.moveTask(aid, groupId, list[i - 1]?.id, list[i]?.id);
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={collision}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onDragCancel={() => {
        setActiveTask(null);
        setActiveGroup(null);
      }}
    >
      <div className="flex h-full items-start gap-4 overflow-x-auto p-5">
        <SortableContext
          items={groups.map((g) => COL + g.id)}
          strategy={horizontalListSortingStrategy}
        >
          {groups.map((g) => (
            <Column key={g.id} group={g} tasks={byGroup[g.id] ?? []} projectId={projectId} />
          ))}
        </SortableContext>

        <div className="w-72 shrink-0">
          {adding ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const name = newName.trim();
                if (name) s.addGroup(projectId, name.toUpperCase());
                setNewName("");
                setAdding(false);
              }}
            >
              <input
                autoFocus
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onBlur={() => {
                  if (!newName.trim()) setAdding(false);
                }}
                onKeyDown={(e) => e.key === "Escape" && setAdding(false)}
                placeholder="Group name, press Enter"
                className="w-full rounded-lg border border-violet-500 bg-zinc-800 px-3 py-2 text-sm outline-none"
              />
            </form>
          ) : (
            <button
              onClick={() => setAdding(true)}
              className="flex w-full items-center gap-2 rounded-lg border border-dashed border-zinc-700 px-3 py-2 text-sm text-zinc-400 hover:border-zinc-500 hover:text-zinc-200"
            >
              <Plus size={15} />
              Add group
            </button>
          )}
        </div>
      </div>

      <DragOverlay>
        {activeTask && <CardBody task={activeTask} overlay />}
        {activeGroup && (
          <div className="w-72 rounded-lg bg-zinc-800 px-4 py-3 text-sm font-semibold shadow-xl">
            {activeGroup.name}
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}

function Column({
  group,
  tasks,
  projectId,
}: {
  group: Group;
  tasks: Task[];
  projectId: string;
}) {
  const s = useStore();
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState("");
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id: COL + group.id });

  const submit = () => {
    const t = title.trim();
    if (t) s.addTask(projectId, group.id, t);
    setTitle("");
  };

  return (
    <section
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn("w-72 shrink-0 rounded-xl bg-zinc-900/70 p-2", isDragging && "opacity-40")}
    >
      <header className="group mb-2 flex items-center gap-2 px-1.5 py-1">
        <h2
          ref={setActivatorNodeRef}
          {...attributes}
          {...listeners}
          className="flex min-w-0 cursor-grab touch-none items-center gap-2 rounded px-2 py-0.5 text-xs font-bold tracking-wide text-white active:cursor-grabbing"
          style={{ background: group.color }}
          title="Drag to reorder group"
        >
          <span className="truncate">{group.name}</span>
        </h2>
        <span className="text-xs text-zinc-500">{tasks.length}</span>
        <div className="ml-auto flex opacity-0 group-hover:opacity-100">
          <button
            title="Rename group"
            onClick={() => {
              const name = prompt("Group name", group.name)?.trim();
              if (name) s.updateGroup(group.id, { name: name.toUpperCase() });
            }}
            className="rounded p-1 text-zinc-500 hover:text-zinc-200"
          >
            <Pencil size={13} />
          </button>
          <button
            title="Delete group"
            onClick={() => {
              const msg = tasks.length
                ? `Delete group "${group.name}" and its ${tasks.length} tasks?`
                : `Delete group "${group.name}"?`;
              if (confirm(msg)) s.deleteGroup(group.id);
            }}
            className="rounded p-1 text-zinc-500 hover:text-red-400"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </header>

      <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
        <ul className="min-h-[40px] space-y-2">
          {tasks.map((t) => (
            <SortableCard key={t.id} task={t} />
          ))}
        </ul>
      </SortableContext>

      {adding ? (
        <form
          className="mt-2"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={() => {
              submit();
              setAdding(false);
            }}
            onKeyDown={(e) => e.key === "Escape" && (setTitle(""), setAdding(false))}
            placeholder="Task name, press Enter"
            className="w-full rounded-lg border border-violet-500 bg-zinc-800 px-3 py-2 text-sm outline-none"
          />
        </form>
      ) : (
        <button
          onClick={() => setAdding(true)}
          className="mt-2 flex w-full items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
        >
          <Plus size={15} />
          Add Task
        </button>
      )}
    </section>
  );
}

function SortableCard({ task }: { task: Task }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
  });
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn(isDragging && "opacity-40")}
      {...attributes}
      {...listeners}
    >
      <CardBody task={task} />
    </li>
  );
}

function CardBody({ task, overlay }: { task: Task; overlay?: boolean }) {
  const { setOpenTaskId } = useStore();
  const overdue = task.due && isOverdue(task.due);
  const subDone = task.subtasks.filter((x) => x.done).length;
  return (
    <div
      onClick={() => setOpenTaskId(task.id)}
      className={cn(
        "cursor-pointer rounded-lg border border-zinc-700/70 bg-zinc-800 p-3 hover:border-zinc-500",
        overlay && "w-72 rotate-1 shadow-2xl"
      )}
    >
      <p className="break-words text-sm text-zinc-100">
        {task.recurringId && (
          <Repeat size={12} className="mr-1.5 inline text-violet-400" aria-label="Recurring" />
        )}
        {task.title}
      </p>
      {task.subtasks.length > 0 && (
        <p className="mt-1 text-xs text-zinc-500">
          {subDone}/{task.subtasks.length} subtasks
        </p>
      )}
      <div className="mt-2.5 flex items-center gap-3">
        <Avatar memberId={task.assigneeId} size={20} />
        <span
          className={cn(
            "flex items-center gap-1 text-xs",
            overdue ? "text-red-400" : task.due ? "text-zinc-300" : "text-zinc-600"
          )}
          title="Due date"
        >
          <Calendar size={14} />
          {task.due && formatDue(task.due)}
        </span>
        <span className="ml-auto">
          <PriorityFlag priority={task.priority} />
        </span>
      </div>
    </div>
  );
}
