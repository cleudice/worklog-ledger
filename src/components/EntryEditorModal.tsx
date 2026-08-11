import { useState } from "react";
import { X } from "lucide-react";
import { useLedgerStore } from "../store/ledgerStore";
import type { EntryDraft, WorkEntry } from "../types";
import { TypeSelect } from "./TypeSelect";
import { DateField } from "./DateField";
import { TimeField } from "./TimeField";
import type { ThemeTokens } from "../theme/tokens";
import { nowHHMM, todayISO } from "../lib/date";

interface Props {
  tokens: ThemeTokens;
  /** null = modo "lançar atividade passada"; preenchido = modo edição */
  editingEntry: WorkEntry | null;
  onClose: () => void;
}

function draftForNew(): EntryDraft {
  const now = new Date();
  const hourAgo = new Date(now.getTime() - 60 * 60000);
  return { issue: "", type: "dev", desc: "", date: todayISO(), start: nowHHMM(hourAgo), end: nowHHMM(now) };
}

function draftForEdit(entry: WorkEntry): EntryDraft {
  return { issue: entry.issue ?? "", type: entry.type, desc: entry.desc, date: entry.date, start: entry.start, end: entry.end };
}

export function EntryEditorModal({ tokens, editingEntry, onClose }: Props) {
  const logPastActivity = useLedgerStore((s) => s.logPastActivity);
  const editEntry = useLedgerStore((s) => s.editEntry);

  const [draft, setDraft] = useState<EntryDraft>(() => (editingEntry ? draftForEdit(editingEntry) : draftForNew()));

  function handleSave() {
    const result = editingEntry ? editEntry(editingEntry.id, draft) : logPastActivity(draft);
    if (result.ok === false) {
      alert(result.error);
      return;
    }
    onClose();
  }

  return (
    <div className="wl-modal-overlay" onClick={onClose}>
      <div className="wl-modal" onClick={(e) => e.stopPropagation()}>
        <div className="wl-modal-head">
          <div className="wl-modal-title">{editingEntry ? "Editar atividade" : "Lançar atividade passada"}</div>
          <button className="wl-modal-close" onClick={onClose} aria-label="Fechar">
            <X size={18} />
          </button>
        </div>

        <div className="wl-field">
          <label className="wl-field-label">Issue (vazio para Reunião)</label>
          <input
            className="wl-input wl-mono"
            style={{ width: "100%" }}
            value={draft.issue}
            onChange={(e) => setDraft({ ...draft, issue: e.target.value })}
            placeholder="ex: PCOM-1423"
          />
        </div>

        <div className="wl-field">
          <label className="wl-field-label">Tipo</label>
          <TypeSelect value={draft.type} onChange={(type) => setDraft({ ...draft, type })} tokens={tokens} fullWidth />
        </div>

        <div className="wl-field">
          <label className="wl-field-label">Descrição</label>
          <textarea
            className="wl-input"
            style={{ width: "100%" }}
            value={draft.desc}
            onChange={(e) => setDraft({ ...draft, desc: e.target.value })}
            placeholder="O que foi feito..."
          />
        </div>

        <div className="wl-field">
          <label className="wl-field-label">Data</label>
          <DateField value={draft.date} onChange={(date) => setDraft({ ...draft, date })} />
        </div>

        <div className="wl-field-row">
          <div className="wl-field">
            <label className="wl-field-label">Início</label>
            <TimeField value={draft.start} onChange={(start) => setDraft({ ...draft, start })} />
          </div>
          <div className="wl-field">
            <label className="wl-field-label">Término</label>
            <TimeField value={draft.end} onChange={(end) => setDraft({ ...draft, end })} />
          </div>
        </div>

        <div className="wl-modal-actions">
          <button className="wl-btn wl-btn-secondary" onClick={onClose}>
            Cancelar
          </button>
          <button className="wl-btn wl-btn-start" onClick={handleSave}>
            Salvar
          </button>
        </div>
      </div>
    </div>
  );
}
