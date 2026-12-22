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
import { COLORS, type Column, type Task } from "@/lib/types";
import { formatDue, parseLocal } from "@/lib/date";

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

interface Props {
  columns: Column[];
  tasks: Task[];
  tasksByColumn: Record<string, Task[]>;
  onMoveTask: (id: string, toColumnId: string, toIndex: number) => void;
  onMoveColumn: (id: string, newIndex: number) => void;
  onAddTask: (columnId: string) => void;
  onEditTask: (t: Task) => void;
  onToggle: (id: string) => void;
  onUpdateColumn: (id: string, patch: { name?: string; color?: string }) => void;
  onDeleteColumn: (id: string) => void;
  onAddColumn: (name: string, color: string) => void;
}

export default function Board(p: Props) {
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [activeCol, setActiveCol] = useState<Column | null>(null);
  const [newName, setNewName] = useState("");

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const onDragStart = (e: DragStartEvent) => {
    const id = String(e.active.id);
    if (isCol(id)) setActiveCol(p.columns.find((c) => COL + c.id === id) ?? null);
    else setActiveTask(p.tasks.find((t) => t.id === id) ?? null);
  };

  const onDragEnd = (e: DragEndEvent) => {
    setActiveTask(null);
    setActiveCol(null);
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const aid = String(active.id);
    const oid = String(over.id);

    if (isCol(aid)) {
      if (!isCol(oid)) return;
      const ids = p.columns.map((c) => COL + c.id);
      p.onMoveColumn(aid.slice(COL.length), ids.indexOf(oid));
      return;
    }

    if (isCol(oid)) {
      const toCol = oid.slice(COL.length);
      const n = (p.tasksByColumn[toCol] ?? []).filter((t) => t.id !== aid).length;
      p.onMoveTask(aid, toCol, n);
      return;
    }

    const overTask = p.tasks.find((t) => t.id === oid);
    const activeT = p.tasks.find((t) => t.id === aid);
    if (!overTask || !activeT) return;
    const list = p.tasksByColumn[overTask.columnId] ?? [];
    let idx = list.findIndex((t) => t.id === oid);
    if (activeT.columnId !== overTask.columnId) {
      const a = active.rect.current.translated;
      if (a && a.top + a.height / 2 > over.rect.top + over.rect.height / 2) idx += 1;
    }
    p.onMoveTask(aid, overTask.columnId, idx);
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={collision}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onDragCancel={() => {
        setActiveTask(null);
        setActiveCol(null);
      }}
    >
      <div className="flex items-start gap-4 overflow-x-auto pb-6">
        <SortableContext
          items={p.columns.map((c) => COL + c.id)}
          strategy={horizontalListSortingStrategy}
        >
          {p.columns.map((c) => (
            <ColumnView
              key={c.id}
              column={c}
              tasks={p.tasksByColumn[c.id] ?? []}
              onAddTask={() => p.onAddTask(c.id)}
              onEditTask={p.onEditTask}
              onToggle={p.onToggle}
              onUpdate={(patch) => p.onUpdateColumn(c.id, patch)}
              onDelete={() => p.onDeleteColumn(c.id)}
            />
          ))}
        </SortableContext>

        <form
          className="w-72 shrink-0 rounded-xl border-2 border-dashed border-slate-300 p-3"
          onSubmit={(e) => {
            e.preventDefault();
            const name = newName.trim();
            if (!name) return;
            p.onAddColumn(name, COLORS[p.columns.length % COLORS.length]);
            setNewName("");
          }}
        >
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="+ Tambah board baru"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
          />
          {newName.trim() && (
            <button className="mt-2 rounded-lg bg-slate-800 px-3 py-1.5 text-sm text-white">
              Tambah
            </button>
          )}
        </form>
      </div>

      <DragOverlay>
        {activeTask && (
          <CardBody task={activeTask} onToggle={() => {}} onEdit={() => {}} overlay />
        )}
        {activeCol && (
          <div className="w-72 rounded-xl bg-slate-200 px-4 py-3 font-semibold shadow-lg">
            {activeCol.name}
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}

function ColumnView({
  column,
  tasks,
  onAddTask,
  onEditTask,
  onToggle,
  onUpdate,
  onDelete,
}: {
  column: Column;
  tasks: Task[];
  onAddTask: () => void;
  onEditTask: (t: Task) => void;
  onToggle: (id: string) => void;
  onUpdate: (patch: { name?: string; color?: string }) => void;
  onDelete: () => void;
}) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id: COL + column.id });

  const nextColor = () => {
    const i = COLORS.indexOf(column.color);
    onUpdate({ color: COLORS[(i + 1) % COLORS.length] });
  };

  return (
    <section
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={`w-72 shrink-0 rounded-xl bg-slate-200/70 p-2 ${isDragging ? "opacity-40" : ""}`}
    >
      <header className="mb-2 flex items-center gap-2 px-2 py-1">
        <button
          title="Ganti warna"
          onClick={nextColor}
          className="h-3.5 w-3.5 shrink-0 rounded-full"
          style={{ background: column.color }}
        />
        <h2
          ref={setActivatorNodeRef}
          {...attributes}
          {...listeners}
          className="min-w-0 flex-1 cursor-grab touch-none truncate font-semibold active:cursor-grabbing"
          title="Tarik untuk memindahkan board"
        >
          {column.name}
        </h2>
        <span className="text-xs text-slate-500">{tasks.length}</span>
        <button
          title="Ganti nama"
          onClick={() => {
            const name = prompt("Nama board", column.name)?.trim();
            if (name) onUpdate({ name });
          }}
          className="text-slate-400 hover:text-slate-700"
        >
          ✎
        </button>
        <button
          title="Hapus board"
          onClick={() => {
            const msg = tasks.length
              ? `Hapus board "${column.name}" beserta ${tasks.length} tugasnya?`
              : `Hapus board "${column.name}"?`;
            if (confirm(msg)) onDelete();
          }}
          className="text-slate-400 hover:text-red-600"
        >
          ✕
        </button>
      </header>

      <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
        <ul className="min-h-[44px] space-y-2">
          {tasks.map((t) => (
            <SortableCard key={t.id} task={t} onToggle={onToggle} onEdit={onEditTask} />
          ))}
        </ul>
      </SortableContext>

      <button
        onClick={onAddTask}
        className="mt-2 w-full rounded-lg px-3 py-2 text-left text-sm text-slate-600 hover:bg-slate-300/60"
      >
        + Tambah tugas
      </button>
    </section>
  );
}

function SortableCard({
  task,
  onToggle,
  onEdit,
}: {
  task: Task;
  onToggle: (id: string) => void;
  onEdit: (t: Task) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
  });
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={isDragging ? "opacity-40" : ""}
      {...attributes}
      {...listeners}
    >
      <CardBody task={task} onToggle={() => onToggle(task.id)} onEdit={() => onEdit(task)} />
    </li>
  );
}

function CardBody({
  task,
  onToggle,
  onEdit,
  overlay,
}: {
  task: Task;
  onToggle: () => void;
  onEdit: () => void;
  overlay?: boolean;
}) {
  const overdue = !task.done && task.due && parseLocal(task.due).getTime() < Date.now();
  return (
    <div
      className={`flex cursor-grab items-start gap-2 rounded-lg border border-slate-200 bg-white p-3 active:cursor-grabbing ${
        overlay ? "w-72 shadow-xl" : "shadow-sm"
      }`}
    >
      <input
        type="checkbox"
        checked={task.done}
        onChange={onToggle}
        className="mt-0.5 h-4 w-4 cursor-pointer accent-indigo-600"
        aria-label={`Selesaikan ${task.title}`}
      />
      <div className="min-w-0 flex-1">
        <p className={`break-words text-sm font-medium ${task.done ? "text-slate-400 line-through" : ""}`}>
          {task.title}
        </p>
        {task.notes && (
          <p className="mt-0.5 line-clamp-2 whitespace-pre-wrap break-words text-xs text-slate-500">
            {task.notes}
          </p>
        )}
        {(task.due || task.repeat !== "none") && (
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
            {task.due && (
              <span className={overdue ? "font-medium text-red-600" : "text-slate-500"}>
                {formatDue(task.due)}
                {overdue && " (terlambat)"}
              </span>
            )}
            {task.remindBefore !== null && task.due && <span>🔔</span>}
            {task.repeat !== "none" && (
              <span className="text-slate-500">
                🔁 {task.repeat === "daily" ? "harian" : "mingguan"}
              </span>
            )}
          </div>
        )}
      </div>
      <button
        onClick={onEdit}
        className="shrink-0 rounded px-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        title="Ubah tugas"
        aria-label="Ubah tugas"
      >
        ✎
      </button>
    </div>
  );
}
