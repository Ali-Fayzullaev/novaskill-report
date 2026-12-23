import { RecommendationButton } from "@/components/RecommendationModal";
import { paidShare, staffing } from "@/lib/calc";
import { EVENING, SPEED } from "@/lib/data";

const { hours, minutes } = SPEED.medianFirstTouch;

const FACTS = [
  { value: `${hours} ч ${minutes} мин`, label: "медиана первого ответа" },
  { value: `${EVENING.sharePct}%`, label: `контактов приходит вечером, с ${EVENING.from} до ${EVENING.to}` },
  {
    value: `${paidShare("hot")}% против ${paidShare("warm")}%`,
    label: "полностью оплачивают: горячие заявки против тёплых контактов",
  },
];

export function Hero() {
  return (
    <header className="flex flex-col gap-6 sm:gap-10">
      <div className="max-w-[48rem]">
        <p className="text-sm text-muted">NovaSkill: нужна ли своя команда продаж</p>
        <h1 className="mt-2 text-[1.75rem] leading-tight font-semibold tracking-tight text-balance text-accent sm:mt-3 sm:text-5xl">
          Да, переходить к своей команде поэтапно
        </h1>
        <p className="mt-3 text-pretty sm:mt-5 sm:text-lg">
          У подрядчика хватает людей, но отвечают они поздно. Начните со своих менеджеров на горячих заявках: штат{" "}
          {staffing.baseStaff} человек, с резервом {staffing.reserveMin}–{staffing.reserveMax}.
        </p>
      </div>

      <dl className="grid rounded-xl border border-line bg-card sm:grid-cols-3">
        {FACTS.map((fact) => (
          <div
            key={fact.label}
            className="flex flex-col-reverse justify-end gap-0.5 border-line px-4 py-3 not-first:border-t sm:gap-2 sm:p-6 sm:not-first:border-t-0 sm:not-first:border-l"
          >
            <dt className="text-sm text-muted">{fact.label}</dt>
            <dd className="text-2xl font-semibold tracking-tight whitespace-nowrap lg:text-[2rem]">{fact.value}</dd>
          </div>
        ))}
      </dl>

      <RecommendationButton />
    </header>
  );
}
