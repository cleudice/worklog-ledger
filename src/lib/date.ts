export function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

export function fmtDuration(minutesInput: number): string {
  const mins = Math.max(0, Math.round(minutesInput));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h}h${m > 0 ? String(m).padStart(2, "0") : ""}` : `${m}min`;
}

export function nowHHMM(d: Date = new Date()): string {
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export function toISODate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function todayISO(): string {
  return toISODate(new Date());
}

export function isoDaysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return toISODate(d);
}

export function dayLabel(iso: string): string {
  const today = todayISO();
  if (iso === today) return "Hoje";
  if (iso === isoDaysAgo(1)) return "Ontem";
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "short" });
}

/** yyyy-MM-dd -> dd/MM/yyyy, pro campo de data mostrar no formato brasileiro. */
export function isoToBR(iso: string): string {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

/** dd/MM/yyyy -> yyyy-MM-dd. Retorna null se não for uma data válida (dia/mês fora do
 * intervalo, ou formato errado) — quem chama decide o que fazer com null. */
export function brToISO(br: string): string | null {
  const match = br.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) return null;
  const [, dd, mm, yyyy] = match;
  const day = Number(dd);
  const month = Number(mm);
  if (month < 1 || month > 12) return null;
  const daysInMonth = new Date(Number(yyyy), month, 0).getDate();
  if (day < 1 || day > daysInMonth) return null;
  return `${yyyy}-${mm}-${dd}`;
}

/** Monta a grade de um calendário mensal (6 semanas x 7 dias, sempre começando no domingo
 * da semana que contém o dia 1) — inclui dias do mês anterior/seguinte pra preencher a
 * grade, quem consome decide como estilizar esses "fora do mês". month é 0-indexado
 * (convenção do Date do JS: 0 = janeiro). */
export function monthGrid(year: number, month: number): Date[] {
  const first = new Date(year, month, 1);
  const start = new Date(year, month, 1 - first.getDay());
  return Array.from({ length: 42 }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
}
