import { useMemo } from "react";
import { useLedgerStore } from "../store/ledgerStore";
import { fmtDuration, toMinutes, todayISO } from "../lib/date";
import { TYPE_LABELS, type ActivityType } from "../types";
import type { ThemeTokens } from "../theme/tokens";
import { typeColor } from "../theme/tokens";

export function SummaryCard({ tokens }: { tokens: ThemeTokens }) {
  const entries = useLedgerStore((s) => s.entries);

  const todayEntries = useMemo(() => entries.filter((e) => e.date === todayISO()), [entries]);
  const totalMinutes = todayEntries.reduce((sum, e) => sum + (toMinutes(e.end) - toMinutes(e.start)), 0);

  const byType = useMemo(() => {
    const m: Partial<Record<ActivityType, number>> = {};
    for (const e of todayEntries) m[e.type] = (m[e.type] ?? 0) + (toMinutes(e.end) - toMinutes(e.start));
    return Object.entries(m) as [ActivityType, number][];
  }, [todayEntries]);

  const maxMinutes = Math.max(1, ...byType.map(([, m]) => m));

  return (
    <div className="wl-card">
      <div className="wl-card-label">Resumo de hoje</div>
      <div className="wl-stat-total wl-mono">{fmtDuration(totalMinutes)}</div>
      <div className="wl-stat-sub">
        {todayEntries.length} {todayEntries.length === 1 ? "atividade registrada" : "atividades registradas"}
      </div>

      {byType.length === 0 && <div className="wl-empty-summary">Nenhum registro ainda hoje.</div>}

      {byType
        .sort((a, b) => b[1] - a[1])
        .map(([type, mins]) => (
          <div className="wl-bar-row" key={type}>
            <span className="wl-bar-label">{TYPE_LABELS[type]}</span>
            <div className="wl-bar-track">
              <div
                className="wl-bar-fill"
                style={{ width: `${Math.min(100, (mins / maxMinutes) * 100)}%`, background: typeColor(tokens, type) }}
              />
            </div>
            <span className="wl-bar-val">{fmtDuration(mins)}</span>
          </div>
        ))}
    </div>
  );
}
