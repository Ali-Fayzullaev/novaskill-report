import { RecommendationButton } from "@/components/RecommendationModal";
import { Section } from "@/components/ui/Section";
import { staffing } from "@/lib/calc";
import { CONTRACTOR, PROPOSAL } from "@/lib/data";
import { num } from "@/lib/format";

const POINTS = [
  {
    title: "Людей достаточно",
    text: `${num(CONTRACTOR.avgInShift)} менеджера в смене у подрядчика при норме ${staffing.inShift}. Значит, дело не в размере команды.`,
  },
  {
    title: "Не хватает скорости",
    text: `Нужна вечерняя смена с ${PROPOSAL.eveningShift.from} до ${PROPOSAL.eveningShift.to} и ответ человека на горячую заявку за ${PROPOSAL.hotResponseMinutes} минут.`,
  },
  {
    title: "Переход идёт поэтапно",
    text: "Свои менеджеры начинают с горячих заявок, подрядчик остаётся на пики. Через 1–2 месяца сравниваем метрики.",
  },
];

export function RecommendationSection() {
  return (
    <Section
      id="recommendation"
      title="Проблема в организации, а не в числе людей"
      lead={`Поэтому нужна своя команда ${staffing.baseStaff}–${staffing.reserveMax} человек, а не расширение подрядчика.`}
    >
      <ul className="grid gap-6 border-t border-line pt-6 sm:grid-cols-3">
        {POINTS.map((point) => (
          <li key={point.title}>
            <h3 className="font-semibold">{point.title}</h3>
            <p className="mt-1 text-muted">{point.text}</p>
          </li>
        ))}
      </ul>
      <RecommendationButton />
    </Section>
  );
}
