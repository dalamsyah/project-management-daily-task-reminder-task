export const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);

export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export const byOrder = <T extends { order: number }>(a: T, b: T) => a.order - b.order;

/** Nilai order di antara dua tetangga, supaya tidak perlu menulis ulang semua item. */
export function between(prev?: number, next?: number): number {
  if (prev === undefined && next === undefined) return 1;
  if (prev === undefined) return next! - 1;
  if (next === undefined) return prev + 1;
  return (prev + next) / 2;
}

export function initials(name: string): string {
  return name.trim().slice(0, 2).toUpperCase();
}

const startOfToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

export function isOverdue(due: string): boolean {
  return new Date(due + "T00:00:00") < startOfToday();
}

export function formatDue(due: string): string {
  const d = new Date(due + "T00:00:00");
  const diff = Math.round((d.getTime() - startOfToday().getTime()) / 86400000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  if (diff === -1) return "Yesterday";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
