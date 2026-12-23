import { RecommendationButton } from "@/components/RecommendationModal";
import { paidShare, staffing } from "@/lib/calc";
import { EVENING, SPEED } from "@/lib/data";

export function Hero() {
  const { hours, minutes } = SPEED.medianFirstTouch;
  return <header className="relative overflow-hidden rounded-[2rem] bg-[#111827] px-5 py-8 text-white shadow-2xl shadow-slate-900/10 sm:px-10 sm:py-12 lg:px-14 lg:py-16">
    <div className="hero-orb pointer-events-none absolute -right-24 -top-28 size-80 rounded-full bg-accent/70 blur-3xl" />
    <div className="relative max-w-3xl">
      <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs text-slate-300"><span className="size-1.5 rounded-full bg-emerald-400" /> Управленческий отчёт · июнь—август 2026</div>
      <p className="text-sm font-medium text-indigo-300">NovaSkill · решение о собственной команде продаж</p>
      <h1 className="mt-3 text-[2.35rem] font-semibold leading-[1.04] tracking-[-0.04em] text-balance sm:text-6xl">Переходим к своей команде — поэтапно</h1>
      <p className="mt-5 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">Проблема не в количестве людей. Подрядчик справляется с объёмом, но отвечает слишком поздно — именно в тот момент, когда приходят самые ценные заявки.</p>
      <div className="mt-8 flex flex-wrap items-center gap-3"><RecommendationButton /><a href="#growth-section" className="rounded-xl border border-white/20 px-4 py-3 text-sm font-medium transition hover:bg-white/10">Изучить данные ↓</a></div>
    </div>
    <dl className="relative mt-10 grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-3">
      {[[`${hours} ч ${minutes} мин`, "медиана первого ответа"], [`${EVENING.sharePct}%`, `контактов приходят с ${EVENING.from} до ${EVENING.to}`], [`${paidShare("hot")}% vs ${paidShare("warm")}%`, "полная оплата: горячие vs тёплые"]].map(([value, label]) => <div key={label} className="bg-white/[.06] px-4 py-4 sm:px-5"><dd className="text-2xl font-semibold tracking-tight">{value}</dd><dt className="mt-1 text-xs leading-5 text-slate-400">{label}</dt></div>)}
    </dl>
  </header>;
}
