"use client";

import { useState } from "react";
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
  const [funnelId, setFunnelId] = useState<FunnelId>("hot");
  return (
    <Section
      id="funnel"
      title={`Горячие заявки оплачивают в ${num(hotToWarmPaidTimes, 0)} раз чаще`}
      lead={`${paidShare("hot")} полных оплат из 100 против ${paidShare("warm")} у тёплых контактов. Горячие заявки стоит взять в пилот первыми.`}
      control={
        <SegmentedControl legend="Воронка" options={OPTIONS} value={funnelId} onChange={setFunnelId} />
      }
    >
      <Card className="funnel-panel">
        <FunnelBars
          stages={FUNNELS[funnelId].stages}
          label={`Воронка: ${FUNNELS[funnelId].label.toLowerCase()}`}
        />
        <div className="paid" aria-live="polite">
          <div aria-hidden className="dots">
            {Array.from({ length: 100 }, (_, i) => (
              <i
                key={i}
                className={i < paidShare(funnelId) ? "lit" : ""}
                style={{ transitionDelay: i * 6 + "ms" }}
              />
            ))}
          </div>
          <div>
            <strong className="changed" key={funnelId}>
              {paidShare(funnelId)}%
            </strong>
            <p>{SUMMARY[funnelId]}</p>
          </div>
        </div>
      </Card>
    </Section>
  );
}
