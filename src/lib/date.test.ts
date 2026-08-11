import { describe, it, expect, vi, afterEach } from "vitest";
import { toMinutes, fmtDuration, nowHHMM, toISODate, todayISO, isoDaysAgo, dayLabel, isoToBR, brToISO, monthGrid } from "./date";

describe("toMinutes", () => {
  it("converte HH:mm para minutos desde meia-noite", () => {
    expect(toMinutes("00:00")).toBe(0);
    expect(toMinutes("01:30")).toBe(90);
    expect(toMinutes("23:59")).toBe(1439);
  });
});

describe("fmtDuration", () => {
  it("formata menos de 1h só em minutos", () => {
    expect(fmtDuration(0)).toBe("0min");
    expect(fmtDuration(45)).toBe("45min");
  });

  it("formata horas exatas sem minutos", () => {
    expect(fmtDuration(60)).toBe("1h");
    expect(fmtDuration(120)).toBe("2h");
  });

  it("formata horas com minutos, minutos com 2 dígitos", () => {
    expect(fmtDuration(88)).toBe("1h28");
    expect(fmtDuration(65)).toBe("1h05");
  });

  it("nunca fica negativo", () => {
    expect(fmtDuration(-10)).toBe("0min");
  });
});

describe("nowHHMM", () => {
  it("formata Date em HH:mm com zero à esquerda", () => {
    expect(nowHHMM(new Date(2026, 0, 1, 9, 5))).toBe("09:05");
    expect(nowHHMM(new Date(2026, 0, 1, 23, 59))).toBe("23:59");
  });
});

describe("toISODate / todayISO / isoDaysAgo", () => {
  it("formata como YYYY-MM-DD com zero à esquerda", () => {
    expect(toISODate(new Date(2026, 0, 5))).toBe("2026-01-05");
    expect(toISODate(new Date(2026, 10, 30))).toBe("2026-11-30");
  });

  it("todayISO bate com a data atual do sistema", () => {
    expect(todayISO()).toBe(toISODate(new Date()));
  });

  it("isoDaysAgo(0) é hoje, isoDaysAgo(1) é ontem", () => {
    expect(isoDaysAgo(0)).toBe(todayISO());
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    expect(isoDaysAgo(1)).toBe(toISODate(yesterday));
  });
});

describe("dayLabel", () => {
  afterEach(() => vi.useRealTimers());

  it("retorna 'Hoje' para a data atual", () => {
    expect(dayLabel(todayISO())).toBe("Hoje");
  });

  it("retorna 'Ontem' para o dia anterior", () => {
    expect(dayLabel(isoDaysAgo(1))).toBe("Ontem");
  });

  it("retorna data por extenso para dias mais antigos", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 7, 11)); // 11/ago/2026 (terça)
    const label = dayLabel("2026-08-05");
    expect(label).toContain("05");
    expect(label.toLowerCase()).not.toBe("hoje");
    expect(label.toLowerCase()).not.toBe("ontem");
  });
});

describe("isoToBR / brToISO", () => {
  it("converte ISO pra formato brasileiro", () => {
    expect(isoToBR("2026-08-11")).toBe("11/08/2026");
    expect(isoToBR("2026-01-05")).toBe("05/01/2026");
  });

  it("converte formato brasileiro pra ISO", () => {
    expect(brToISO("11/08/2026")).toBe("2026-08-11");
    expect(brToISO("05/01/2026")).toBe("2026-01-05");
  });

  it("rejeita formato errado", () => {
    expect(brToISO("2026-08-11")).toBeNull();
    expect(brToISO("11-08-2026")).toBeNull();
    expect(brToISO("abc")).toBeNull();
    expect(brToISO("")).toBeNull();
  });

  it("rejeita mês fora do intervalo", () => {
    expect(brToISO("11/13/2026")).toBeNull();
    expect(brToISO("11/00/2026")).toBeNull();
  });

  it("rejeita dia inválido pro mês (considerando ano bissexto)", () => {
    expect(brToISO("30/02/2026")).toBeNull(); // fevereiro nunca tem 30
    expect(brToISO("29/02/2026")).toBeNull(); // 2026 não é bissexto
    expect(brToISO("29/02/2028")).toBe("2028-02-29"); // 2028 é bissexto
  });

  it("é a inversa uma da outra", () => {
    expect(brToISO(isoToBR("2026-08-11"))).toBe("2026-08-11");
    expect(isoToBR(brToISO("11/08/2026")!)).toBe("11/08/2026");
  });
});

describe("monthGrid", () => {
  it("sempre retorna 42 dias (6 semanas completas)", () => {
    expect(monthGrid(2026, 7)).toHaveLength(42); // agosto/2026
  });

  it("a grade sempre começa num domingo", () => {
    const grid = monthGrid(2026, 7);
    expect(grid[0].getDay()).toBe(0);
  });

  it("inclui o dia 1 do mês pedido", () => {
    const grid = monthGrid(2026, 7); // agosto/2026
    const day1 = grid.find((d) => d.getDate() === 1 && d.getMonth() === 7);
    expect(day1).toBeDefined();
  });

  it("inclui dias do mês anterior/seguinte pra completar a grade", () => {
    // agosto/2026 começa numa sexta — a grade deve trazer dias de julho antes do dia 1
    const grid = monthGrid(2026, 7);
    expect(grid[0].getMonth()).toBe(6); // julho
  });

  it("dezembro rola pra janeiro do ano seguinte sem quebrar", () => {
    const grid = monthGrid(2026, 11); // dezembro/2026
    const last = grid[grid.length - 1];
    expect(last.getFullYear() === 2026 || last.getFullYear() === 2027).toBe(true);
  });
});
