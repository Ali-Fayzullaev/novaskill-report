"use client";

import { ParticleFigure } from "./ParticleFigure";
import { useState, useEffect } from "react";
import { useReport } from "./ReportState";
import { FunnelBars } from "@/components/charts/FunnelBars";
import { Card } from "@/components/ui/Card";
import { Section } from "@/components/ui/Section";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { hotToWarmPaidTimes, paidShare } from "@/lib/calc";
import { FUNNELS, type FunnelId } from "@/lib/data";
import { num } from "@/lib/format";

const OPTIONS = (["warm", "hot"] as const).map((id) => ({ id, label: FUNNELS[id].label }));

/** Сколько человек из 100 теряется на каждом шаге. */
const losses = (id: FunnelId) =>
  FUNNELS[id].stages.slice(1).map((stage, i) => FUNNELS[id].stages[i].value - stage.value);

const [hotStart, hotOrder, hotPaid] = losses("hot");
const warmOrder = losses("warm")[1];

const SUMMARY: Record<FunnelId, string> = {
  warm: `Из 100 тёплых контактов полностью оплачивают ${paidShare("warm")}. Больше всего теряется между диалогом и заказом: ${warmOrder}.`,
  hot: `Из 100 горячих заявок полностью оплачивают ${paidShare("hot")}. Потери почти одинаковы на каждом шаге: ${hotStart}, ${hotOrder} и ${hotPaid}.`,
};

export function FunnelSection() {
  const {
    state: { funnel: funnelId, stage },
    update,
    paused,
    toggleMotion,
  } = useReport();
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing || paused) return;
    const timer = setTimeout(() => {
      if (stage < 3) update({ stage: stage + 1 });
      if (stage >= 2) setPlaying(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, [playing, stage, update, paused]);
  const stages = FUNNELS[funnelId].stages;
  const current = stages[stage];
  const previous = stages[stage - 1];
  return (
    <Section
      id="funnel"
      title={`Горячие заявки оплачивают в ${num(hotToWarmPaidTimes, 0)} раз чаще`}
      lead={`${paidShare("hot")} полных оплат из 100 против ${paidShare("warm")} у тёплых контактов. Горячие заявки стоит взять в пилот первыми.`}
      control={
        <SegmentedControl
          legend="Воронка"
          options={OPTIONS}
          value={funnelId}
          onChange={(funnel) => {
            setPlaying(false);
            update({ funnel });
          }}
        />
      }
    >
      <Card className="funnel-panel">
        <div>
          <FunnelBars
            stages={stages}
            selected={stage}
            select={(stage) => {
              setPlaying(false);
              update({ stage });
            }}
            label={`Воронка: ${FUNNELS[funnelId].label.toLowerCase()}`}
          />
          <button
            className="text-link mt-5"
            onClick={() => {
              if (paused) {
                toggleMotion();
                if (playing) return;
              }
              if (!playing) update({ stage: 0 });
              setPlaying(!playing);
            }}
          >
            {paused
              ? playing
                ? "Продолжить показ с анимацией"
                : "Включить анимацию и показать путь"
              : playing
                ? "Остановить показ"
                : "Показать путь 100 клиентов →"}
          </button>
        </div>
        <div className="paid" aria-live="polite">
          <div aria-hidden className="dots">
            <ParticleFigure scene="contacts" value={current.value} />
            {Array.from({ length: 100 }, (_, i) => (
              <i key={i} className={i < current.value ? "lit" : ""} />
            ))}
          </div>
          <div>
            <strong className="changed" key={funnelId + stage}>
              {current.value}%
            </strong>
            <p>{stage === 3 ? SUMMARY[funnelId] : current.label + " · " + current.value + " из 100"}</p>
            {previous && (
              <small>С прошлого этапа перешли {num((current.value / previous.value) * 100)}%</small>
            )}
          </div>
        </div>
      </Card>
    </Section>
  );
}
