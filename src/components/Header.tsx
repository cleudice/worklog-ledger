import { useRef } from "react";
import { Sun, Moon, Download, Upload } from "lucide-react";
import { useLedgerStore } from "../store/ledgerStore";
import { buildBackup, parseBackup } from "../lib/backup";

export function Header() {
  const theme = useLedgerStore((s) => s.theme);
  const toggleTheme = useLedgerStore((s) => s.toggleTheme);
  const entries = useLedgerStore((s) => s.entries);
  const mergeEntries = useLedgerStore((s) => s.mergeEntries);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleExport() {
    const backup = buildBackup(entries);
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `workflow-ledger-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function handleImportClick() {
    fileInputRef.current?.click();
  }

  async function handleFileChosen(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ""; // permite escolher o mesmo arquivo de novo depois
    if (!file) return;

    try {
      const text = await file.text();
      const imported = parseBackup(text);
      const added = mergeEntries(imported);
      alert(
        added > 0
          ? `${added} ${added === 1 ? "atividade importada" : "atividades importadas"}. O que já existia não foi alterado.`
          : "Nenhuma atividade nova encontrada nesse backup — tudo que ele tinha já estava salvo aqui."
      );
    } catch (err) {
      alert(err instanceof Error ? err.message : "Não foi possível importar esse arquivo.");
    }
  }

  return (
    <div className="wl-header">
      <div className="wl-title">
        worklog <span className="wl-accent">·</span> ledger
      </div>
      <div className="wl-header-right">
        <div className="wl-date wl-mono">
          {new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "long" })}
        </div>
        <button className="wl-icon-btn" onClick={handleExport} title="Exportar backup (.json)" aria-label="Exportar backup">
          <Download size={15} />
        </button>
        <button className="wl-icon-btn" onClick={handleImportClick} title="Importar backup (.json)" aria-label="Importar backup">
          <Upload size={15} />
        </button>
        <input ref={fileInputRef} type="file" accept="application/json" style={{ display: "none" }} onChange={handleFileChosen} />
        <button className="wl-icon-btn" onClick={toggleTheme} title="Alternar tema" aria-label="Alternar tema">
          {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
        </button>
      </div>
    </div>
  );
}
