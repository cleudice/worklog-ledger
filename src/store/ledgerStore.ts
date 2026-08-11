import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ActivityType, EntryDraft, RunningEntry, Theme, WorkEntry } from "../types";
import { nowHHMM, todayISO, toMinutes } from "../lib/date";
import { uid } from "../lib/uid";

export type Result = { ok: true } | { ok: false; error: string };

interface LedgerState {
  entries: WorkEntry[];
  theme: Theme;
  running: RunningEntry | null;

  startTimer: (issue: string, type: ActivityType, desc: string) => Result;
  stopTimer: () => Result;
  logPastActivity: (draft: EntryDraft) => Result;
  editEntry: (id: string, draft: EntryDraft) => Result;
  deleteEntry: (id: string) => void;
  toggleTheme: () => void;
  /** Adiciona entradas vindas de um backup, ignorando qualquer id que já exista —
   * nunca sobrescreve o que já está salvo. Retorna quantas eram realmente novas. */
  mergeEntries: (incoming: WorkEntry[]) => number;
}

/** Regras compartilhadas por start/logPast/edit — mesma validação usada nas versões
 * anteriores (WPF Domain): issue obrigatória exceto para Reunião. */
function validateIssue(issue: string, type: ActivityType): string | null {
  if (type !== "reuniao" && !issue.trim()) {
    return "Informe a issue — obrigatório para todo tipo, exceto Reunião.";
  }
  return null;
}

function validateRange(start: string, end: string): string | null {
  if (toMinutes(end) <= toMinutes(start)) {
    return "O horário de término precisa ser depois do início.";
  }
  return null;
}

export const useLedgerStore = create<LedgerState>()(
  persist(
    (set, get) => ({
      entries: [],
      theme: "dark",
      running: null,

      startTimer: (issue, type, desc) => {
        if (get().running) {
          return { ok: false, error: "Já existe uma atividade em andamento. Encerre-a antes de iniciar outra." };
        }
        const issueError = validateIssue(issue, type);
        if (issueError) return { ok: false, error: issueError };

        set({
          running: {
            issue: issue.trim(),
            type,
            desc: desc.trim(),
            startTs: Date.now(),
            startLabel: nowHHMM(),
            date: todayISO(),
          },
        });
        return { ok: true };
      },

      stopTimer: () => {
        const running = get().running;
        if (!running) return { ok: false, error: "Nenhuma atividade em andamento." };

        const durationMin = (Date.now() - running.startTs) / 60000;
        const end = durationMin < 1 ? nowHHMM(new Date(Date.now() + 60000)) : nowHHMM();

        const entry: WorkEntry = {
          id: uid(),
          issue: running.issue || null,
          type: running.type,
          desc: running.desc,
          date: running.date,
          start: running.startLabel,
          end,
        };

        set({ entries: [entry, ...get().entries], running: null });
        return { ok: true };
      },

      logPastActivity: (draft) => {
        const issueError = validateIssue(draft.issue, draft.type);
        if (issueError) return { ok: false, error: issueError };
        const rangeError = validateRange(draft.start, draft.end);
        if (rangeError) return { ok: false, error: rangeError };

        const entry: WorkEntry = {
          id: uid(),
          issue: draft.issue.trim() || null,
          type: draft.type,
          desc: draft.desc.trim(),
          date: draft.date,
          start: draft.start,
          end: draft.end,
        };
        set({ entries: [entry, ...get().entries] });
        return { ok: true };
      },

      editEntry: (id, draft) => {
        const issueError = validateIssue(draft.issue, draft.type);
        if (issueError) return { ok: false, error: issueError };
        const rangeError = validateRange(draft.start, draft.end);
        if (rangeError) return { ok: false, error: rangeError };

        const exists = get().entries.some((e) => e.id === id);
        if (!exists) return { ok: false, error: "Atividade não encontrada." };

        set({
          entries: get().entries.map((e) =>
            e.id === id
              ? {
                  ...e,
                  issue: draft.issue.trim() || null,
                  type: draft.type,
                  desc: draft.desc.trim(),
                  date: draft.date,
                  start: draft.start,
                  end: draft.end,
                }
              : e
          ),
        });
        return { ok: true };
      },

      deleteEntry: (id) => {
        set({ entries: get().entries.filter((e) => e.id !== id) });
      },

      toggleTheme: () => {
        set({ theme: get().theme === "dark" ? "light" : "dark" });
      },

      mergeEntries: (incoming) => {
        const existingIds = new Set(get().entries.map((e) => e.id));
        const newOnes = incoming.filter((e) => !existingIds.has(e.id));
        if (newOnes.length > 0) {
          set({ entries: [...get().entries, ...newOnes] });
        }
        return newOnes.length;
      },
    }),
    { name: "workflow-ledger" }
  )
);
