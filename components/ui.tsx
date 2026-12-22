import { Flag, User } from "lucide-react";
import { MEMBERS, PRIORITIES, type Priority } from "@/lib/types";
import { cn, initials } from "@/lib/utils";

export function Avatar({
  memberId,
  size = 22,
  className,
}: {
  memberId: string | null;
  size?: number;
  className?: string;
}) {
  const m = MEMBERS.find((x) => x.id === memberId);
  if (!m) {
    return (
      <span
        className={cn(
          "inline-flex items-center justify-center rounded-full border border-dashed border-zinc-600 text-zinc-500",
          className
        )}
        style={{ width: size, height: size }}
        title="Unassigned"
      >
        <User size={size * 0.55} />
      </span>
    );
  }
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-full font-semibold text-white",
        className
      )}
      style={{ width: size, height: size, background: m.color, fontSize: size * 0.42 }}
      title={m.name}
    >
      {initials(m.name)}
    </span>
  );
}

export function PriorityFlag({ priority, size = 14 }: { priority: Priority; size?: number }) {
  const p = PRIORITIES.find((x) => x.id === priority)!;
  return (
    <span title={p.label} className="inline-flex">
      <Flag
        size={size}
        style={{ color: p.color }}
        fill={priority === "none" ? "none" : p.color}
      />
    </span>
  );
}
