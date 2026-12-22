const pad = (n: number) => String(n).padStart(2, "0");

export function toLocalInput(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export function dayKey(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function parseLocal(s: string): Date {
  return new Date(s); // "YYYY-MM-DDTHH:mm" dibaca sebagai waktu lokal
}

export function addDays(s: string, days: number): string {
  const d = parseLocal(s);
  d.setDate(d.getDate() + days);
  return toLocalInput(d);
}

export function formatDue(s: string): string {
  const d = parseLocal(s);
  const today = dayKey(new Date());
  const tomorrow = dayKey(new Date(Date.now() + 86400000));
  const key = dayKey(d);
  const time = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  if (key === today) return `Hari ini, ${time}`;
  if (key === tomorrow) return `Besok, ${time}`;
  return `${d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })}, ${time}`;
}
