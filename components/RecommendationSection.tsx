import { RecommendationButton } from "./RecommendationModal";
import { Section } from "./ui/Section";
import { staffing, launchTimes } from "@/lib/calc";
import { PROPOSAL } from "@/lib/data";
import { reserveRange } from "@/lib/staffingReport";
import { num } from "@/lib/format";

const points = [
  [
    "Запустить вечернюю смену",
    `С ${PROPOSAL.eveningShift.from} до ${PROPOSAL.eveningShift.to} свои менеджеры берут горячие заявки. Цель — первый ответ человека за ${PROPOSAL.hotResponseMinutes} минут.`,
  ],
  [
    "Сохранить помощь подрядчика",
    `На старте подрядчик ведёт тёплые контакты и помогает в дни запуска, когда поток в ${num(launchTimes)} раза выше среднего за август.`,
  ],
  [
    "Сравнить результаты",
    "Через 1–2 месяца сравните время ответа и полные оплаты за 14 дней на схожих заявках. Если оба показателя улучшатся, передавайте остальной поток.",
  ],
];

export function RecommendationSection() {
  return (
    <Section
      id="recommendation"
      title="Начните с вечернего пилота"
      lead={`Для всего потока при графике 5/2 нужно ${staffing.baseStaff} человек, с резервом ${reserveRange} — ${staffing.reserveMin}–${staffing.reserveMax}. Сначала проверьте, как скорость ответа влияет на оплаты.`}
    >
      <ol className="steps reveal">
        {points.map(([title, text], i) => (
          <li key={title}>
            <span>0{i + 1}</span>
            <h3>{title}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ol>
      <RecommendationButton />
    </Section>
  );
}
