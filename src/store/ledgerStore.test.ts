import { describe, it, expect, beforeEach, vi } from "vitest";
import { useLedgerStore } from "./ledgerStore";

function resetStore() {
  useLedgerStore.setState({ entries: [], theme: "dark", running: null });
}

describe("ledgerStore", () => {
  beforeEach(() => {
    resetStore();
    localStorage.clear();
  });

  describe("startTimer", () => {
    it("inicia com issue e tipo Dev", () => {
      const result = useLedgerStore.getState().startTimer("PCOM-1423", "dev", "corrigindo bug");
      expect(result.ok).toBe(true);
      expect(useLedgerStore.getState().running?.issue).toBe("PCOM-1423");
    });

    it("permite Reunião sem issue", () => {
      const result = useLedgerStore.getState().startTimer("", "reuniao", "daily");
      expect(result.ok).toBe(true);
    });

    it("rejeita Dev sem issue", () => {
      const result = useLedgerStore.getState().startTimer("", "dev", "x");
      expect(result.ok).toBe(false);
      expect(useLedgerStore.getState().running).toBeNull();
    });

    it("rejeita iniciar uma segunda atividade enquanto outra está rodando", () => {
      useLedgerStore.getState().startTimer("PCOM-1", "dev", "a");
      const second = useLedgerStore.getState().startTimer("PCOM-2", "dev", "b");
      expect(second.ok).toBe(false);
    });
  });

  describe("stopTimer", () => {
    it("move a atividade em andamento para entries e limpa running", () => {
      useLedgerStore.getState().startTimer("PCOM-1423", "dev", "corrigindo bug");
      const result = useLedgerStore.getState().stopTimer();
      expect(result.ok).toBe(true);
      expect(useLedgerStore.getState().running).toBeNull();
      expect(useLedgerStore.getState().entries).toHaveLength(1);
      expect(useLedgerStore.getState().entries[0].issue).toBe("PCOM-1423");
    });

    it("falha se não há nada em andamento", () => {
      const result = useLedgerStore.getState().stopTimer();
      expect(result.ok).toBe(false);
    });

    it("garante pelo menos 1 minuto de duração mesmo se parado instantaneamente", () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date(2026, 7, 11, 10, 0, 0));
      useLedgerStore.getState().startTimer("PCOM-1", "dev", "a");
      vi.setSystemTime(new Date(2026, 7, 11, 10, 0, 5)); // 5 segundos depois
      useLedgerStore.getState().stopTimer();
      const entry = useLedgerStore.getState().entries[0];
      expect(entry.start).not.toBe(entry.end);
      vi.useRealTimers();
    });
  });

  describe("logPastActivity", () => {
    const draft = { issue: "PAPR-882", type: "bug" as const, desc: "investigado deadlock", date: "2026-08-10", start: "09:00", end: "10:30" };

    it("cria uma entrada retroativa", () => {
      const result = useLedgerStore.getState().logPastActivity(draft);
      expect(result.ok).toBe(true);
      expect(useLedgerStore.getState().entries).toHaveLength(1);
    });

    it("rejeita término antes do início", () => {
      const result = useLedgerStore.getState().logPastActivity({ ...draft, start: "10:30", end: "09:00" });
      expect(result.ok).toBe(false);
      expect(useLedgerStore.getState().entries).toHaveLength(0);
    });

    it("rejeita issue vazia para tipo diferente de Reunião", () => {
      const result = useLedgerStore.getState().logPastActivity({ ...draft, issue: "" });
      expect(result.ok).toBe(false);
    });
  });

  describe("editEntry", () => {
    it("atualiza os campos da entrada existente", () => {
      useLedgerStore.getState().logPastActivity({ issue: "PCOM-1", type: "dev", desc: "a", date: "2026-08-10", start: "09:00", end: "10:00" });
      const id = useLedgerStore.getState().entries[0].id;

      const result = useLedgerStore.getState().editEntry(id, { issue: "PCOM-2", type: "revisao", desc: "editado", date: "2026-08-10", start: "14:00", end: "15:00" });
      expect(result.ok).toBe(true);

      const edited = useLedgerStore.getState().entries.find((e) => e.id === id);
      expect(edited?.issue).toBe("PCOM-2");
      expect(edited?.type).toBe("revisao");
    });

    it("falha para id inexistente", () => {
      const result = useLedgerStore.getState().editEntry("id-que-nao-existe", { issue: "X", type: "dev", desc: "", date: "2026-08-10", start: "09:00", end: "10:00" });
      expect(result.ok).toBe(false);
    });
  });

  describe("deleteEntry", () => {
    it("remove a entrada pelo id", () => {
      useLedgerStore.getState().logPastActivity({ issue: "PCOM-1", type: "dev", desc: "a", date: "2026-08-10", start: "09:00", end: "10:00" });
      const id = useLedgerStore.getState().entries[0].id;

      useLedgerStore.getState().deleteEntry(id);
      expect(useLedgerStore.getState().entries).toHaveLength(0);
    });
  });

  describe("toggleTheme", () => {
    it("alterna entre dark e light", () => {
      expect(useLedgerStore.getState().theme).toBe("dark");
      useLedgerStore.getState().toggleTheme();
      expect(useLedgerStore.getState().theme).toBe("light");
      useLedgerStore.getState().toggleTheme();
      expect(useLedgerStore.getState().theme).toBe("dark");
    });
  });

  describe("mergeEntries", () => {
    it("adiciona entradas com id novo", () => {
      useLedgerStore.getState().logPastActivity({ issue: "PCOM-1", type: "dev", desc: "a", date: "2026-08-10", start: "09:00", end: "10:00" });
      const added = useLedgerStore.getState().mergeEntries([
        { id: "backup-1", issue: "PAPR-2", type: "bug", desc: "b", date: "2026-08-09", start: "09:00", end: "10:00" },
      ]);
      expect(added).toBe(1);
      expect(useLedgerStore.getState().entries).toHaveLength(2);
    });

    it("nunca sobrescreve uma entrada com id que já existe", () => {
      useLedgerStore.getState().logPastActivity({ issue: "PCOM-1", type: "dev", desc: "original", date: "2026-08-10", start: "09:00", end: "10:00" });
      const existingId = useLedgerStore.getState().entries[0].id;

      const added = useLedgerStore.getState().mergeEntries([
        { id: existingId, issue: "PCOM-1", type: "dev", desc: "tentativa de sobrescrever", date: "2026-08-10", start: "09:00", end: "10:00" },
      ]);

      expect(added).toBe(0);
      expect(useLedgerStore.getState().entries).toHaveLength(1);
      expect(useLedgerStore.getState().entries[0].desc).toBe("original");
    });

    it("lista vazia não adiciona nada", () => {
      const added = useLedgerStore.getState().mergeEntries([]);
      expect(added).toBe(0);
      expect(useLedgerStore.getState().entries).toHaveLength(0);
    });
  });
});
