export type ActivityType = "dev" | "reuniao" | "bug" | "suporte" | "revisao";

export interface WorkEntry {
  id: string;
  /** null representa Reunião — único tipo que pode não ter issue vinculada. */
  issue: string | null;
  type: ActivityType;
  desc: string;
  /** formato YYYY-MM-DD */
  date: string;
  /** formato HH:mm */
  start: string;
  /** formato HH:mm */
  end: string;
}

export interface RunningEntry {
  issue: string;
  type: ActivityType;
  desc: string;
  startTs: number;
  startLabel: string;
  date: string;
}

export interface EntryDraft {
  issue: string;
  type: ActivityType;
  desc: string;
  date: string;
  start: string;
  end: string;
}

export type Theme = "dark" | "light";

export const TYPE_LABELS: Record<ActivityType, string> = {
  dev: "Dev",
  reuniao: "Reunião",
  bug: "Bug",
  suporte: "Suporte",
  revisao: "Revisão",
};

export const ACTIVITY_TYPES: ActivityType[] = ["dev", "reuniao", "bug", "suporte", "revisao"];
