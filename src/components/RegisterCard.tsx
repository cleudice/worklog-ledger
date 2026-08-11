import { useEffect, useRef, useState } from "react";
import { Play, Square } from "lucide-react";
import { useLedgerStore } from "../store/ledgerStore";
import type { ActivityType } from "../types";
import { TypeSelect } from "./TypeSelect";
import type { ThemeTokens } from "../theme/tokens";

export function RegisterCard({ tokens }: { tokens: ThemeTokens }) {
  const running = useLedgerStore((s) => s.running);
  const startTimer = useLedgerStore((s) => s.startTimer);
  const stopTimer = useLedgerStore((s) => s.stopTimer);

  const [issue, setIssue] = useState("");
  const [type, setType] = useState<ActivityType>("dev");
  const [desc, setDesc] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const tickRef = useRef<ReturnType<typeof setInterval> | undefined>(undefined);

  useEffect(() => {
    if (running) {
      tickRef.current = setInterval(() => setElapsed(Math.floor((Date.now() - running.startTs) / 1000)), 1000);
    } else {
      clearInterval(tickRef.current);
      setElapsed(0);
    }
    return () => clearInterval(tickRef.current);
  }, [running]);

  const canStart = type === "reuniao" || issue.trim().length > 0;

  function handleStart() {
    const result = startTimer(issue, type, desc);
    if (result.ok === false) {
      alert(result.error);
      return;
    }
    setIssue("");
    setType("dev");
    setDesc("");
  }

  function handleStop() {
    const result = stopTimer();
    if (result.ok === false) alert(result.error);
  }

  return (
    <div className="wl-card">
      <div className="wl-card-label">Registrar atividade</div>

      {running ? (
        <div className="wl-running">
          <div className="wl-running-info">
            <span className="wl-pulse" />
            <div>
              <div className="wl-running-issue wl-mono">{running.issue || "Reunião"}</div>
              <div className="wl-running-desc">{running.desc || "sem descrição ainda"}</div>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div className="wl-timer wl-mono">
              {String(Math.floor(elapsed / 3600)).padStart(2, "0")}:
              {String(Math.floor((elapsed % 3600) / 60)).padStart(2, "0")}:
              {String(elapsed % 60).padStart(2, "0")}
            </div>
            <button className="wl-btn wl-btn-stop" onClick={handleStop}>
              <Square size={13} fill="currentColor" /> Parar
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="wl-row">
            <input
              className="wl-input wl-mono"
              placeholder="Issue (ex: PCOM-1423) ou vazio p/ reunião"
              value={issue}
              onChange={(e) => setIssue(e.target.value)}
            />
            <TypeSelect value={type} onChange={setType} tokens={tokens} />
          </div>
          <div className="wl-row">
            <textarea
              className="wl-input"
              placeholder="O que está sendo feito..."
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
            />
          </div>
          <button className="wl-btn wl-btn-start" style={{ width: "100%" }} onClick={handleStart} disabled={!canStart}>
            <Play size={13} fill="currentColor" /> Iniciar
          </button>
        </>
      )}
    </div>
  );
}
