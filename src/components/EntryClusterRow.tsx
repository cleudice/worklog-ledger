import { useState } from "react";
import { ChevronDown, ChevronRight, Pencil, Trash2 } from "lucide-react";
import type { EntryCluster } from "../lib/cluster";
import { TYPE_LABELS } from "../types";
import { fmtDuration, toMinutes } from "../lib/date";
import type { ThemeTokens } from "../theme/tokens";
import { typeColor } from "../theme/tokens";
import { useLedgerStore } from "../store/ledgerStore";
import type { WorkEntry } from "../types";

interface Props {
  cluster: EntryCluster;
  tokens: ThemeTokens;
  onEdit: (entry: WorkEntry) => void;
}

export function EntryClusterRow({ cluster, tokens, onEdit }: Props) {
  const [expanded, setExpanded] = useState(false);
  const deleteEntry = useLedgerStore((s) => s.deleteEntry);
  const color = typeColor(tokens, cluster.type);

  const totalMinutes = cluster.items.reduce((sum, e) => sum + (toMinutes(e.end) - toMinutes(e.start)), 0);
  const isGroup = cluster.items.length > 1;

  function handleDelete(entry: WorkEntry) {
    if (window.confirm("Excluir este lançamento?")) deleteEntry(entry.id);
  }

  return (
    <div className="wl-entry">
      <div className="wl-entry-graph">
        <div className="wl-entry-dot" style={{ background: color }} />
        <div className="wl-entry-line" />
      </div>
      <div className="wl-entry-body">
        <div
          className="wl-entry-top"
          style={isGroup ? { cursor: "pointer" } : undefined}
          onClick={isGroup ? () => setExpanded((x) => !x) : undefined}
        >
          {isGroup && (expanded ? <ChevronDown size={13} color={tokens.textFaint} /> : <ChevronRight size={13} color={tokens.textFaint} />)}
          <span className="wl-entry-issue">{cluster.issue || "—"}</span>
          <span className="wl-entry-type" style={{ background: `${color}22`, color }}>
            {TYPE_LABELS[cluster.type]}
          </span>
          <span className="wl-entry-time">
            {isGroup ? (
              <>
                {fmtDuration(totalMinutes)} · {cluster.items.length} sessões
              </>
            ) : (
              <>
                {cluster.items[0].start}–{cluster.items[0].end} · {fmtDuration(totalMinutes)}
              </>
            )}
          </span>
          {!isGroup && (
            <div className="wl-entry-actions">
              <button className="wl-entry-action-btn" onClick={(e) => { e.stopPropagation(); onEdit(cluster.items[0]); }} title="Editar" aria-label="Editar">
                <Pencil size={13} />
              </button>
              <button className="wl-entry-action-btn" onClick={(e) => { e.stopPropagation(); handleDelete(cluster.items[0]); }} title="Excluir" aria-label="Excluir">
                <Trash2 size={13} />
              </button>
            </div>
          )}
        </div>

        {!isGroup && (
          <div className="wl-entry-desc">{cluster.items[0].desc || <span style={{ opacity: 0.5 }}>(sem descrição)</span>}</div>
        )}

        {isGroup && !expanded && (
          <div className="wl-entry-desc">{cluster.items.length} sessões — clique pra ver cada uma</div>
        )}

        {isGroup && expanded && (
          <div className="wl-cluster-sessions">
            {cluster.items.map((entry) => (
              <div className="wl-cluster-session" key={entry.id}>
                <div className="wl-cluster-session-top">
                  <span className="wl-entry-time wl-cluster-session-time">
                    {entry.start}–{entry.end} · {fmtDuration(toMinutes(entry.end) - toMinutes(entry.start))}
                  </span>
                  <div className="wl-entry-actions">
                    <button className="wl-entry-action-btn" onClick={() => onEdit(entry)} title="Editar" aria-label="Editar">
                      <Pencil size={13} />
                    </button>
                    <button className="wl-entry-action-btn" onClick={() => handleDelete(entry)} title="Excluir" aria-label="Excluir">
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
                <div className="wl-entry-desc">{entry.desc || <span style={{ opacity: 0.5 }}>(sem descrição)</span>}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
