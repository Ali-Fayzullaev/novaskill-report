"use client";

import { createContext, useContext, useRef } from "react";
import { hotToWarmPaidTimes, launchTimes, paidShare, staffing } from "@/lib/calc";
import { CONTRACTOR, PROPOSAL, SPEED } from "@/lib/data";
import { Icon } from "./ui/Icon";
import { num } from "@/lib/format";

const OpenContext = createContext<() => void>(() => {});

/** Держит одно модальное окно на страницу; открыть его может любая RecommendationButton. */
export function RecommendationProvider({ children }: { children: React.ReactNode }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  return (
    <OpenContext.Provider value={() => dialogRef.current?.showModal()}>
      {children}
      <RecommendationDialog dialogRef={dialogRef} />
    </OpenContext.Provider>
  );
}

export function RecommendationButton() {
  const open = useContext(OpenContext);
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const el = e.currentTarget;
        const rect = el.getBoundingClientRect();
        el.style.setProperty(
          "--magnet",
          (e.clientX - rect.left - rect.width / 2) * 0.055 +
            "px " +
            (e.clientY - rect.top - rect.height / 2) * 0.14 +
            "px",
        );
      }}
      onPointerLeave={(e) => e.currentTarget.style.removeProperty("--magnet")}
      onClick={open}
      className="cta"
    >
      Показать рекомендацию <Icon name="diagonal" />
    </button>
  );
}

const { eveningShift, hotResponseMinutes } = PROPOSAL;

const STEPS = [
  {
    title: "Свои менеджеры берут горячие заявки",
    text: `Первыми закрываем вечер: усиленная смена с ${eveningShift.from} до ${eveningShift.to}.`,
  },
  {
    title: "Подрядчик остаётся на пики запусков",
    text: `В день запуска контактов в ${num(launchTimes)} раза больше, чем в обычный день августа. Резерв штата такой пик не закроет.`,
  },
  {
    title: "Через 1–2 месяца сравниваем метрики",
    text: "Скорость ответа и долю полных оплат у своей команды и у подрядчика. По итогам решаем, передавать ли своим остальной поток.",
  },
];

function RecommendationDialog({ dialogRef }: { dialogRef: React.RefObject<HTMLDialogElement | null> }) {
  // Закрываем, только если нажатие и началось, и закончилось на фоне:
  // иначе окно пропадёт при выделении текста с выходом за край.
  const pressedBackdrop = useRef(false);
  const close = () => dialogRef.current?.close();

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="recommendation-title"
      onPointerDown={(e) => {
        pressedBackdrop.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        if (pressedBackdrop.current && e.target === e.currentTarget) close();
      }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-[40rem] overflow-y-auto overscroll-contain rounded-xl border border-line bg-card text-ink shadow-xl backdrop:bg-ink/40"
    >
      <div className="p-5 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <h2
            id="recommendation-title"
            className="text-xl font-semibold tracking-tight text-balance sm:text-2xl"
          >
            Начните с вечерней смены
          </h2>
          <button
            type="button"
            aria-label="Закрыть"
            onClick={close}
            className="-mt-2 -mr-2 flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted hover:bg-track hover:text-ink"
          >
            <svg
              aria-hidden
              viewBox="0 0 20 20"
              className="size-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
            >
              <path d="M4 4l12 12M16 4L4 16" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <p className="mt-4 rounded-lg bg-accent-soft p-4 font-medium text-[#a2370d]">
          Цель пилота — ответить на горячую заявку за {hotResponseMinutes} минут. Сейчас за это время отвечают
          на {SPEED.within15MinPct}% обращений.
        </p>

        <p className="mt-4">
          Для всего потока нужно {staffing.baseStaff} менеджеров при графике 5/2 или {staffing.reserveMin}–
          {staffing.reserveMax} с резервом.
        </p>
        <h3 className="mt-6 font-semibold">Почему</h3>
        <ul className="mt-2 flex list-disc flex-col gap-2 pl-5 marker:text-quiet">
          <li>
            В смене у подрядчика в среднем {num(CONTRACTOR.avgInShift)} менеджера. Для обычного дня по расчёту
            хватает {staffing.inShift}.
          </li>
          <li>На {SPEED.automationFirstPct}% сообщений сначала отвечает только автоматика.</li>
          <li>
            Горячие заявки полностью оплачивают в {num(hotToWarmPaidTimes, 0)} раз чаще: {paidShare("hot")}%
            против {paidShare("warm")}%.
          </li>
        </ul>

        <h3 className="mt-6 font-semibold">Как переходить</h3>
        <ol className="mt-3 flex flex-col gap-4">
          {STEPS.map((step, i) => (
            <li key={step.title} className="flex gap-3">
              <span
                aria-hidden
                className="flex size-7 shrink-0 items-center justify-center rounded-full border border-line text-sm font-semibold text-accent"
              >
                {i + 1}
              </span>
              <div>
                <p className="font-medium">{step.title}</p>
                <p className="mt-0.5 text-muted">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>

        <p className="mt-6 border-t border-line pt-4 text-sm text-muted">
          Пилот покажет, помогает ли быстрый ответ увеличить долю оплат. Стоимость команды и подрядчика в
          отчёте не сравнивается, таких данных нет.
        </p>
      </div>
    </dialog>
  );
}
