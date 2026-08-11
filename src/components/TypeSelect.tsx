import { useState } from "react";
import type { ActivityType } from "../types";
import { ACTIVITY_TYPES, TYPE_LABELS } from "../types";
import type { ThemeTokens } from "../theme/tokens";
import { typeColor } from "../theme/tokens";

interface Props {
  value: ActivityType;
  onChange: (type: ActivityType) => void;
  tokens: ThemeTokens;
  fullWidth?: boolean;
}

export function TypeSelect({ value, onChange, tokens, fullWidth }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <div className="wl-type-select" style={fullWidth ? { width: "100%" } : undefined}>
      <button type="button" className="wl-type-btn" style={fullWidth ? { width: "100%" } : undefined} onClick={() => setOpen((o) => !o)}>
        <span className="wl-dot" style={{ background: typeColor(tokens, value) }} />
        {TYPE_LABELS[value]}
      </button>
      {open && (
        <>
          <div style={{ position: "fixed", inset: 0, zIndex: 10 }} onClick={() => setOpen(false)} />
          <div className="wl-type-menu" style={fullWidth ? { width: "100%" } : undefined}>
            {ACTIVITY_TYPES.map((type) => (
              <div
                key={type}
                className="wl-type-item"
                onClick={() => {
                  onChange(type);
                  setOpen(false);
                }}
              >
                <span className="wl-dot" style={{ background: typeColor(tokens, type) }} />
                {TYPE_LABELS[type]}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
