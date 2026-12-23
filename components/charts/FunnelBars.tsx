"use client";

import { Bar, BarChart, LabelList, Rectangle, ResponsiveContainer, XAxis, YAxis, type BarShapeProps } from "recharts";
import type { FunnelStage } from "@/lib/data";

const ROW_HEIGHT = 68;
const BAR_HEIGHT = 24;

type Props = { stages: FunnelStage[]; label: string };

/** Горизонтальная воронка: подпись этапа над полосой, чтобы длинные названия помещались на 360 px. */
export function FunnelBars({ stages, label }: Props) {
  const description = stages.map((s) => `${s.label}: ${s.value}`).join(", ");
  const last = stages.length - 1;

  const renderBar = (props: BarShapeProps) => (
    <Rectangle
      {...props}
      radius={[0, 4, 4, 0]}
      fill={props.index === last ? "var(--color-accent)" : "var(--color-quiet)"}
    />
  );

  return (
    <div role="img" aria-label={`${label}, из 100. ${description}`} style={{ height: stages.length * ROW_HEIGHT }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          layout="vertical"
          data={stages}
          margin={{ top: 12, right: 44, bottom: -12, left: 0 }}
          accessibilityLayer={false}
        >
          <XAxis type="number" domain={[0, 100]} hide />
          <YAxis type="category" dataKey="label" hide />
          <Bar dataKey="value" barSize={BAR_HEIGHT} shape={renderBar} background={{ fill: "var(--color-track)" }}>
            <LabelList dataKey="value" position="right" offset={10} fill="var(--color-ink)" fontSize={18} fontWeight={600} />
            <LabelList
              dataKey="label"
              content={({ x, y, value }) => (
                <text x={Number(x)} y={Number(y) - 9} fill="var(--color-muted)" fontSize={14}>
                  {value}
                </text>
              )}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
