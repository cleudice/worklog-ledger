import { useMemo } from "react";
import { GitCommit, Plus } from "lucide-react";
import { useLedgerStore } from "../store/ledgerStore";
import { dayLabel, isoDaysAgo, toMinutes } from "../lib/date";
import { clusterEntries } from "../lib/cluster";
import type { WorkEntry } from "../types";
import { EntryClusterRow } from "./EntryClusterRow";
import type { ThemeTokens } from "../theme/tokens";

interface Props {
  tokens: ThemeTokens;
  onNewPast: () => void;
  onEdit: (entry: WorkEntry) => void;
}

export function HistoryList({ tokens, onNewPast, onEdit }: Props) {
  const entries = useLedgerStore((s) => s.entries);

  const grouped = useMemo(() => {
    const cutoff = isoDaysAgo(6);
    const byDay: Record<string, WorkEntry[]> = {};
    for (const e of entries) {
      if (e.date < cutoff) continue;
      (byDay[e.date] ??= []).push(e);
    }
    return Object.entries(byDay)
      .sort((a, b) => (a[0] < b[0] ? 1 : -1))
      .map(([date, items]) => ({
        date,
        clusters: clusterEntries([...items].sort((a, b) => toMinutes(b.start) - toMinutes(a.start))),
      }));
  }, [entries]);

  return (
    <>
      <div className="wl-ledger-head">
        <div className="wl-ledger-head-left">
          <GitCommit size={13} /> Histórico
        </div>
        <button className="wl-ghost-btn" onClick={onNewPast}>
          <Plus size={13} /> Lançar atividade passada
        </button>
      </div>

      {grouped.length === 0 && <div className="wl-empty">Nenhuma atividade registrada ainda.</div>}

      {grouped.map(({ date, clusters }) => (
        <div className="wl-day" key={date}>
          <div className="wl-day-label">{dayLabel(date)}</div>
          {clusters.map((cluster) => (
            <EntryClusterRow key={cluster.issue ? `${cluster.issue}|${cluster.type}` : cluster.items[0].id} cluster={cluster} tokens={tokens} onEdit={onEdit} />
          ))}
        </div>
      ))}
    </>
  );
}
