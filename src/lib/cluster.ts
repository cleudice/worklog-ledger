import type { WorkEntry, ActivityType } from "../types";

export interface EntryCluster {
  issue: string | null;
  type: ActivityType;
  items: WorkEntry[];
}

/**
 * Agrupa entradas (já de um único dia) por issue+tipo. Entradas sem issue (Reunião) nunca
 * se juntam entre si — sem uma issue em comum não tem como saber se são "a mesma atividade"
 * ou reuniões diferentes que por acaso caíram no mesmo tipo, então cada uma fica sozinha.
 * A ordem dos clusters segue a posição da primeira ocorrência de cada chave na lista de
 * entrada — se a lista já vier ordenada por horário decrescente, o cluster aparece na
 * posição da sessão mais recente daquele issue+tipo.
 */
export function clusterEntries(entries: WorkEntry[]): EntryCluster[] {
  const map = new Map<string, EntryCluster>();
  const order: string[] = [];

  for (const e of entries) {
    const key = e.issue ? `${e.issue}|${e.type}` : `__single__|${e.id}`;
    if (!map.has(key)) {
      map.set(key, { issue: e.issue, type: e.type, items: [] });
      order.push(key);
    }
    map.get(key)!.items.push(e);
  }

  return order.map((k) => map.get(k)!);
}
