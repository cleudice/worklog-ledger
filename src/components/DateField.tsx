import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { isoToBR, monthGrid, toISODate, todayISO } from "../lib/date";

interface Props {
  value: string; // ISO yyyy-MM-dd
  onChange: (isoValue: string) => void;
}

const WEEKDAYS = ["D", "S", "T", "Q", "Q", "S", "S"];
const MONTHS = [
  "janeiro", "fevereiro", "março", "abril", "maio", "junho",
  "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
];

/**
 * Calendário de verdade em vez de campo de texto — clica no dia, não digita. Renderiza via
 * portal (document.body) posicionado por coordenadas fixas: assim o calendário não fica
 * preso ao overflow do modal (que é o que causava aquele scroll duplicado/feio quando o
 * dropdown de hora abria dentro do modal).
 */
export function DateField({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0, width: 0 });
  const btnRef = useRef<HTMLButtonElement>(null);

  const selected = value ? new Date(value + "T00:00:00") : new Date();
  const [viewYear, setViewYear] = useState(selected.getFullYear());
  const [viewMonth, setViewMonth] = useState(selected.getMonth());

  function openCalendar() {
    const rect = btnRef.current!.getBoundingClientRect();
    setCoords({ top: rect.bottom + 6, left: rect.left, width: rect.width });
    setViewYear(selected.getFullYear());
    setViewMonth(selected.getMonth());
    setOpen(true);
  }

  function shiftMonth(delta: number) {
    let m = viewMonth + delta;
    let y = viewYear;
    if (m < 0) { m = 11; y -= 1; }
    if (m > 11) { m = 0; y += 1; }
    setViewMonth(m);
    setViewYear(y);
  }

  const grid = monthGrid(viewYear, viewMonth);
  const todayIso = todayISO();

  return (
    <>
      <button
        type="button"
        ref={btnRef}
        className="wl-type-btn wl-mono"
        style={{ width: "100%", justifyContent: "space-between" }}
        onClick={openCalendar}
      >
        {value ? isoToBR(value) : "Selecionar data"}
      </button>

      {open &&
        createPortal(
          <>
            <div style={{ position: "fixed", inset: 0, zIndex: 60 }} onClick={() => setOpen(false)} />
            <div className="wl-cal-menu" style={{ top: coords.top, left: coords.left, minWidth: Math.max(coords.width, 250) }}>
              <div className="wl-cal-header">
                <button type="button" className="wl-cal-nav" onClick={() => shiftMonth(-1)} aria-label="Mês anterior">
                  <ChevronLeft size={14} />
                </button>
                <span className="wl-cal-month-label">
                  {MONTHS[viewMonth]} {viewYear}
                </span>
                <button type="button" className="wl-cal-nav" onClick={() => shiftMonth(1)} aria-label="Próximo mês">
                  <ChevronRight size={14} />
                </button>
              </div>

              <div className="wl-cal-weekdays">
                {WEEKDAYS.map((w, i) => (
                  <span key={i}>{w}</span>
                ))}
              </div>

              <div className="wl-cal-grid">
                {grid.map((d) => {
                  const iso = toISODate(d);
                  const outside = d.getMonth() !== viewMonth;
                  const isSelected = iso === value;
                  const isToday = iso === todayIso;
                  return (
                    <button
                      type="button"
                      key={iso}
                      className={[
                        "wl-cal-day",
                        outside ? "wl-cal-day-outside" : "",
                        isSelected ? "wl-cal-day-selected" : "",
                        isToday && !isSelected ? "wl-cal-day-today" : "",
                      ].join(" ")}
                      onClick={() => {
                        onChange(iso);
                        setOpen(false);
                      }}
                    >
                      {d.getDate()}
                    </button>
                  );
                })}
              </div>
            </div>
          </>,
          document.body
        )}
    </>
  );
}
