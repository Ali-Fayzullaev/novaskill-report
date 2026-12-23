"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { defaults, readScenario, scenarioLink, type Scenario } from "@/lib/scenario";

type Report = {
  paused: boolean;
  toggleMotion: () => void;
  state: Scenario;
  update: (patch: Partial<Scenario>) => void;
};
const ReportContext = createContext<Report | null>(null);

export function ReportProvider({ children }: { children: ReactNode }) {
  const [paused, setPaused] = useState(false);
  function toggleMotion() {
    document.documentElement.toggleAttribute("data-paused", !paused);
    setPaused(!paused);
  }
  const [state, setState] = useState(defaults);
  useEffect(() => {
    const restore = () => setState(readScenario(location.search));
    const frame = requestAnimationFrame(restore);
    window.addEventListener("popstate", restore);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("popstate", restore);
    };
  }, []);
  function update(patch: Partial<Scenario>) {
    const next = { ...state, ...patch };
    const url = new URL(scenarioLink(location.href, next));
    url.hash = location.hash;
    history.replaceState(history.state, "", url.href);
    setState(next);
  }
  return (
    <ReportContext.Provider value={{ state, update, paused, toggleMotion }}>
      {children}
    </ReportContext.Provider>
  );
}

export function useReport() {
  const report = useContext(ReportContext);
  if (!report) throw new Error("ReportProvider is missing");
  return report;
}
