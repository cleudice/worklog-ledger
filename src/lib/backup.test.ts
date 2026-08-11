import { describe, it, expect } from "vitest";
import { buildBackup, parseBackup } from "./backup";
import type { WorkEntry } from "../types";

const sample: WorkEntry[] = [
  { id: "a", issue: "PCOM-1", type: "dev", desc: "x", date: "2026-08-11", start: "09:00", end: "10:00" },
  { id: "b", issue: null, type: "reuniao", desc: "daily", date: "2026-08-11", start: "10:00", end: "10:30" },
];

describe("buildBackup / parseBackup", () => {
  it("round-trip: buildBackup + JSON.stringify + parseBackup devolve as mesmas entradas", () => {
    const backup = buildBackup(sample);
    const json = JSON.stringify(backup);
    expect(parseBackup(json)).toEqual(sample);
  });

  it("inclui versão e data de exportação", () => {
    const backup = buildBackup(sample);
    expect(backup.version).toBe(1);
    expect(typeof backup.exportedAt).toBe("string");
  });

  it("rejeita JSON malformado", () => {
    expect(() => parseBackup("{ isso nao é json")).toThrow();
  });

  it("rejeita objeto sem a lista 'entries'", () => {
    expect(() => parseBackup(JSON.stringify({ foo: "bar" }))).toThrow();
  });

  it("rejeita quando 'entries' não é array", () => {
    expect(() => parseBackup(JSON.stringify({ entries: "não é lista" }))).toThrow();
  });

  it("rejeita entrada sem campo obrigatório", () => {
    const broken = { entries: [{ id: "a", type: "dev" /* faltam date/start/end */ }] };
    expect(() => parseBackup(JSON.stringify(broken))).toThrow();
  });

  it("aceita lista vazia de entradas", () => {
    expect(parseBackup(JSON.stringify({ entries: [] }))).toEqual([]);
  });
});
