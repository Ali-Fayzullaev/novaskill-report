"use client";

import { Bar, BarChart, LabelList, Rectangle, ResponsiveContainer, XAxis, type BarShapeProps } from "recharts";
import { MONTHS, type MonthId } from "@/lib/data";

type Props = {
  metric: "contactsPerDay" | "hotPerDay";
  selected: MonthId;
  label: string;
};

export function MonthlyBars({ metric, selected, label }: Props) {
  const description = MONTHS.map((m) => `${m.label}: ${m[metric]}`).join(", ");

  const renderBar = (props: BarShapeProps) => (
    <Rectangle
      {...props}
      radius={[4, 4, 0, 0]}
      fill={MONTHS[props.index].id === selected ? "var(--color-accent)" : "var(--color-quiet)"}
    />
  );

  return (
    <div role="img" aria-label={`${label}. ${description}`} className="mt-4 h-52">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={[...MONTHS]}
          margin={{ top: 28, right: 0, bottom: 0, left: 0 }}
          barCategoryGap="28%"
          accessibilityLayer={false}
        >
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={{ stroke: "var(--color-line)" }}
            tick={{ fill: "var(--color-muted)", fontSize: 14 }}
            interval={0}
          />
          <Bar dataKey={metric} shape={renderBar} maxBarSize={72}>
            <LabelList dataKey={metric} position="top" offset={8} fill="var(--color-ink)" fontSize={16} fontWeight={600} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
