import type { WorkEntry } from "../types";

export interface BackupFile {
  version: 1;
  exportedAt: string;
  entries: WorkEntry[];
}

export function buildBackup(entries: WorkEntry[]): BackupFile {
  return { version: 1, exportedAt: new Date().toISOString(), entries };
}

const REQUIRED_STRING_FIELDS: (keyof WorkEntry)[] = ["id", "type", "date", "start", "end"];

/** Faz o parse e valida a estrutura mínima de um arquivo de backup. Lança Error com uma
 * mensagem que pode ir direto pro usuário se o arquivo não for reconhecível. */
export function parseBackup(json: string): WorkEntry[] {
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    throw new Error("Não consegui ler o arquivo — não é um JSON válido.");
  }

  if (!data || typeof data !== "object" || !Array.isArray((data as { entries?: unknown }).entries)) {
    throw new Error("Arquivo de backup inválido — não encontrei a lista de atividades esperada.");
  }

  const entries = (data as { entries: unknown[] }).entries;
  for (const raw of entries) {
    if (!raw || typeof raw !== "object") {
      throw new Error("Arquivo de backup inválido — uma das atividades não é um objeto reconhecível.");
    }
    for (const field of REQUIRED_STRING_FIELDS) {
      if (typeof (raw as Record<string, unknown>)[field] !== "string") {
        throw new Error(`Arquivo de backup inválido — uma atividade está sem o campo "${field}".`);
      }
    }
  }

  return entries as WorkEntry[];
}
