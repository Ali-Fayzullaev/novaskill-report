"use client";
import { useState } from "react";
import { scenarioLink } from "@/lib/scenario";
import { useReport } from "./ReportState";
import { Icon } from "./ui/Icon";

export function ScenarioActions() {
  const { state } = useReport();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [snapshot, setSnapshot] = useState(state);
  const [manual, setManual] = useState(false);
  async function share() {
    setSnapshot(state);
    const link = scenarioLink(location.href, state);
    try {
      await navigator.clipboard.writeText(link);
      setManual(false);
      setMessage("Ссылка на сценарий скопирована");
    } catch {
      setManual(true);
      setMessage("Скопируйте ссылку из поля ниже");
    }
  }
  async function save() {
    setSnapshot(state);
    setBusy(true);
    setMessage("");
    setManual(false);
    try {
      const { downloadReport } = await import("@/lib/downloadReport");
      await downloadReport(state);
      setMessage("PDF готов к сохранению");
    } catch {
      setMessage("Не удалось создать PDF. Проверьте соединение и повторите попытку.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="scenario-actions">
      <button onClick={share}>
        <Icon name="link" />
        Скопировать ссылку
      </button>
      <button onClick={save} disabled={busy}>
        <Icon name="download" />
        {busy ? "Готовим PDF…" : "Скачать PDF"}
      </button>
      <small role="status">{snapshot === state ? message : ""}</small>
      {manual && snapshot === state && (
        <input
          aria-label="Ссылка на сценарий"
          readOnly
          onFocus={(e) => e.target.select()}
          value={scenarioLink(location.href, state)}
        />
      )}
    </div>
  );
}
