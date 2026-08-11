import { useState } from "react";
import { useThemeVars } from "./theme/useThemeVars";
import { Header } from "./components/Header";
import { RegisterCard } from "./components/RegisterCard";
import { SummaryCard } from "./components/SummaryCard";
import { HistoryList } from "./components/HistoryList";
import { EntryEditorModal } from "./components/EntryEditorModal";
import type { WorkEntry } from "./types";

export default function App() {
  const tokens = useThemeVars();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<WorkEntry | null>(null);

  function openNewPast() {
    setEditingEntry(null);
    setModalOpen(true);
  }

  function openEdit(entry: WorkEntry) {
    setEditingEntry(entry);
    setModalOpen(true);
  }

  return (
    <div className="wl-root">
      <div className="wl-wrap">
        <Header />

        <div className="wl-grid">
          <RegisterCard tokens={tokens} />
          <SummaryCard tokens={tokens} />
        </div>

        <HistoryList tokens={tokens} onNewPast={openNewPast} onEdit={openEdit} />
      </div>

      {modalOpen && (
        <EntryEditorModal tokens={tokens} editingEntry={editingEntry} onClose={() => setModalOpen(false)} />
      )}
    </div>
  );
}
