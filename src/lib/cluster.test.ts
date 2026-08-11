import { describe, it, expect } from "vitest";
import { clusterEntries } from "./cluster";
import type { WorkEntry } from "../types";

function entry(overrides: Partial<WorkEntry>): WorkEntry {
  return {
    id: Math.random().toString(36),
    issue: "PCOM-1",
    type: "dev",
    desc: "",
    date: "2026-08-11",
    start: "09:00",
    end: "10:00",
    ...overrides,
  };
}

describe("clusterEntries", () => {
  it("agrupa entradas com a mesma issue e tipo", () => {
    const entries = [
      entry({ id: "a", issue: "PCLI-6775", type: "dev", start: "13:17", end: "16:57" }),
      entry({ id: "b", issue: "PCLI-6775", type: "dev", start: "09:55", end: "12:17" }),
    ];
    const clusters = clusterEntries(entries);
    expect(clusters).toHaveLength(1);
    expect(clusters[0].items).toHaveLength(2);
    expect(clusters[0].issue).toBe("PCLI-6775");
  });

  it("não agrupa issues diferentes mesmo com o mesmo tipo", () => {
    const entries = [entry({ id: "a", issue: "PCOM-1", type: "dev" }), entry({ id: "b", issue: "PCOM-2", type: "dev" })];
    expect(clusterEntries(entries)).toHaveLength(2);
  });

  it("não agrupa a mesma issue com tipos diferentes", () => {
    const entries = [entry({ id: "a", issue: "PCOM-1", type: "dev" }), entry({ id: "b", issue: "PCOM-1", type: "bug" })];
    expect(clusterEntries(entries)).toHaveLength(2);
  });

  it("NUNCA agrupa entradas sem issue (Reunião), mesmo com o mesmo tipo", () => {
    const entries = [
      entry({ id: "a", issue: null, type: "reuniao", desc: "daily" }),
      entry({ id: "b", issue: null, type: "reuniao", desc: "retro" }),
    ];
    const clusters = clusterEntries(entries);
    expect(clusters).toHaveLength(2);
    expect(clusters.every((c) => c.items.length === 1)).toBe(true);
  });

  it("preserva a ordem da primeira ocorrência de cada chave", () => {
    const entries = [
      entry({ id: "a", issue: "PCOM-2", type: "dev" }),
      entry({ id: "b", issue: "PCOM-1", type: "dev" }),
      entry({ id: "c", issue: "PCOM-2", type: "dev" }),
    ];
    const clusters = clusterEntries(entries);
    expect(clusters.map((c) => c.issue)).toEqual(["PCOM-2", "PCOM-1"]);
    expect(clusters[0].items).toHaveLength(2);
  });

  it("lista vazia retorna array vazio", () => {
    expect(clusterEntries([])).toEqual([]);
  });
});
