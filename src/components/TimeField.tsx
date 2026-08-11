import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

interface Props {
  value: string; // "HH:mm"
  onChange: (value: string) => void;
}

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
const MINUTES = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0"));

/**
 * Dropdown de hora com duas colunas roláveis, renderizado via portal (document.body) e
 * posicionado por coordenadas fixas — não fica preso ao overflow do elemento pai. Antes,
 * como o dropdown abria *dentro* do modal (que tem overflow-y:auto), o navegador contava a
 * altura do dropdown aberto na área rolável do modal inteiro, gerando um scroll duplicado
 * e feio (e, no Windows, com a barra de rolagem clássica branca/com setas, que não dava
 * pra estilizar por estar "vazando" pro overflow errado).
 */
export function TimeField({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0, width: 0 });
  const btnRef = useRef<HTMLButtonElement>(null);
  const hourRef = useRef<HTMLDivElement>(null);
  const minuteRef = useRef<HTMLDivElement>(null);

  const [h, m] = value && /^\d{2}:\d{2}$/.test(value) ? value.split(":") : ["00", "00"];

  function openMenu() {
    const rect = btnRef.current!.getBoundingClientRect();
    setCoords({ top: rect.bottom + 6, left: rect.left, width: rect.width });
    setOpen(true);
  }

  useEffect(() => {
    if (!open) return;
    hourRef.current?.querySelector(`[data-v="${h}"]`)?.scrollIntoView({ block: "center" });
    minuteRef.current?.querySelector(`[data-v="${m}"]`)?.scrollIntoView({ block: "center" });
  }, [open, h, m]);

  function setHour(next: string) {
    onChange(`${next}:${m}`);
  }
  function setMinute(next: string) {
    onChange(`${h}:${next}`);
  }

  return (
    <>
      <button type="button" ref={btnRef} className="wl-type-btn wl-mono" style={{ width: "100%", justifyContent: "space-between" }} onClick={openMenu}>
        {h}:{m}
      </button>

      {open &&
        createPortal(
          <>
            <div style={{ position: "fixed", inset: 0, zIndex: 60 }} onClick={() => setOpen(false)} />
            <div className="wl-time-menu" style={{ top: coords.top, left: coords.left, minWidth: Math.max(coords.width, 140) }}>
              <div className="wl-time-col wl-mono" ref={hourRef}>
                {HOURS.map((v) => (
                  <div key={v} data-v={v} className={`wl-time-item ${v === h ? "wl-time-item-active" : ""}`} onClick={() => setHour(v)}>
                    {v}
                  </div>
                ))}
              </div>
              <div className="wl-time-col wl-mono" ref={minuteRef}>
                {MINUTES.map((v) => (
                  <div key={v} data-v={v} className={`wl-time-item ${v === m ? "wl-time-item-active" : ""}`} onClick={() => setMinute(v)}>
                    {v}
                  </div>
                ))}
              </div>
            </div>
          </>,
          document.body
        )}
    </>
  );
}
