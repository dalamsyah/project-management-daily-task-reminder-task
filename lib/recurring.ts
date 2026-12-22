import type { RecurringTemplate } from "./types";

export const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const pad = (n: number) => String(n).padStart(2, "0");

export const toDateStr = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

function matches(r: RecurringTemplate, d: Date): boolean {
  if (r.frequency === "daily") return true;
  if (r.frequency === "weekly") return r.weekdays.includes(d.getDay());
  const lastDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  return d.getDate() === Math.min(r.monthDay, lastDay);
}

/**
 * Tanggal kemunculan terbaru (<= hari ini) yang belum dibuatkan tugasnya.
 * Jika beberapa kemunculan terlewat (aplikasi tidak dibuka), hanya yang terbaru dipakai.
 */
export function latestOccurrence(r: RecurringTemplate, today: Date): string | null {
  for (let i = 0; i < 400; i++) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
    const ds = toDateStr(d);
    if (ds < r.startDate) return null;
    if (r.lastGenerated && ds <= r.lastGenerated) return null;
    if (matches(r, d)) return ds;
  }
  return null;
}

export function describeSchedule(r: RecurringTemplate): string {
  if (r.frequency === "daily") return "Every day";
  if (r.frequency === "weekly")
    return `Every ${[...r.weekdays].sort().map((d) => WEEKDAYS[d]).join(", ")}`;
  return `Monthly on day ${r.monthDay}`;
}
