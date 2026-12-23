"use client";

import { useEffect, useRef, useState } from "react";
import { CONTRACTOR, EVENING, FUNNELS, MONTHS, PROPOSAL, SPEED } from "@/lib/data";
import { days, forecast } from "@/lib/scenario";
import { monthKpi, paidShare, staffing } from "@/lib/calc";
import { reserveRange } from "@/lib/staffingReport";
import { fixed, num } from "@/lib/format";
import { useReport } from "./ReportState";
import { Icon } from "./ui/Icon";
import { Counter } from "./ui/Counter";
import { SegmentedControl } from "./ui/SegmentedControl";
import { ScenarioActions } from "./ScenarioActions";

const funnelTypes = (["warm", "hot"] as const).map((id) => ({ id, label: FUNNELS[id].label }));
const labels = ["Обзор", "Динамика", "Скорость", "Воронка", "Штат", "План перехода"];
const end = labels.length - 1;

function Page({ index }: { index: number }) {
  const { state, update } = useReport();
  const { month, day, funnel, managers } = state;
  const { load, selected, required, permanent } = forecast(state);
  const kpi = monthKpi(month);
  const t = SPEED.medianFirstTouch;
  const slides = [
    {
      heading: "Свой отдел продаж",
      image: "office-1",
      text: "Начните с горячих заявок вечером. Оставьте подрядчика на время пилота и на дни запусков.",
      facts: [
        [staffing.inShift, "в обычной смене"],
        [staffing.baseStaff, "базовый штат"],
        [staffing.reserveMin + "–" + staffing.reserveMax, `с резервом ${reserveRange}`],
      ],
    },
    {
      heading: "Поток почти удвоился",
      image: "office-2",
      text: `С июня по август число новых контактов выросло с ${MONTHS[0].contactsPerDay} до ${MONTHS[2].contactsPerDay} в день. Сравните показатели по месяцам.`,
      control: (
        <SegmentedControl
          legend="Месяц показа"
          options={MONTHS}
          value={month}
          onChange={(month) => update({ month })}
        />
      ),
      facts: [
        [kpi.contactsPerDay, "контактов в день"],
        [kpi.hotPerDay, "горячих заявок"],
        [num(kpi.contactsPerHot), "контактов на заявку"],
      ],
    },
    {
      heading: "Большинство пишет вечером",
      image: "evening",
      text: `С ${EVENING.from} до ${EVENING.to} приходит ${EVENING.sharePct}% контактов. На ${SPEED.automationFirstPct}% сообщений сначала отвечает автоматика.`,
      facts: [
        [`${t.hours} ч ${t.minutes} мин`, "медиана ответа"],
        [SPEED.within15MinPct + "%", "ответ за 15 минут"],
        [SPEED.within3WorkHoursPct + "%", "за 3 рабочих часа"],
      ],
    },
    {
      heading: "Какие заявки оплачивают",
      image: "office-1",
      text: `Из 100 горячих заявок полностью оплачивают ${paidShare("hot")}, из 100 тёплых контактов — ${paidShare("warm")}. Сравните путь до оплаты.`,
      control: (
        <SegmentedControl
          legend="Воронка показа"
          options={funnelTypes}
          value={funnel}
          onChange={(funnel) => update({ funnel })}
        />
      ),
      facts: FUNNELS[funnel].stages.slice(1).map((s) => [s.value, s.label]),
    },
    {
      heading: "Нагрузка на смену",
      image: "office-2",
      text: `${selected.contacts} контактов. В смене ${managers} чел., у подрядчика в среднем ${num(CONTRACTOR.avgInShift)}. Модель предполагает одинаковые трудозатраты на контакт. Пики требуют временного усиления.`,
      control: (
        <SegmentedControl
          legend="День показа"
          options={days}
          value={day}
          onChange={(day) => update({ day })}
        />
      ),
      facts: [
        [required, "нужно в смене"],
        [fixed(load) + " ч", "на человека"],
        [permanent, "штат с резервом " + state.reserve + "%"],
      ],
    },
    {
      heading: "Проверить за 1–2 месяца",
      image: "office-3",
      text: `Свои менеджеры берут горячие заявки с ${PROPOSAL.eveningShift.from} до ${PROPOSAL.eveningShift.to}. Цель — ответ человека за ${PROPOSAL.hotResponseMinutes} минут. Сравните скорость ответа и оплаты за 14 дней на схожих заявках. Если оба показателя улучшатся, расширьте пилот.`,
      control: <ScenarioActions />,
    },
  ];
  const slide = slides[index];
  return (
    <div className="slide-content" style={{ backgroundImage: `url(/${slide.image}.webp)` }}>
      <div className="slide-copy">
        <p className="eyebrow">
          0{index + 1} / {labels[index]}
        </p>
        <h2 id="slide-title">{slide.heading}</h2>
        <p>{slide.text}</p>
        {slide.control}
        {slide.facts && (
          <dl>
            {slide.facts.map(([value, label]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd key={value}>
                  <Counter value={value} />
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </div>
  );
}

export function Presentation() {
  const [index, setIndex] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const ownsFullscreen = useRef(false);
  useEffect(() => {
    const handle = () => {
      if (ownsFullscreen.current && !document.fullscreenElement) dialog.current?.close();
    };
    document.addEventListener("fullscreenchange", handle);
    return () => document.removeEventListener("fullscreenchange", handle);
  }, []);
  function start() {
    setIndex(0);
    dialog.current?.showModal();
    if (document.fullscreenEnabled && !document.fullscreenElement) {
      document.documentElement
        .requestFullscreen()
        .then(() => {
          if (dialog.current?.open) ownsFullscreen.current = true;
          else void document.exitFullscreen();
        })
        .catch(() => {
          /* The dialog already fills the viewport. */
        });
    }
  }
  const move = (n: number) => setIndex((i) => Math.max(0, Math.min(end, i + n)));
  return (
    <>
      <button
        className="present"
        onClick={start}
        aria-label="Презентация для директора"
        title="Презентация для директора"
      >
        <Icon name="play" />
        <span>Презентация</span>
      </button>
      <dialog
        className="deck"
        ref={dialog}
        aria-labelledby="slide-title"
        onClose={() => {
          if (ownsFullscreen.current && document.fullscreenElement) void document.exitFullscreen();
          ownsFullscreen.current = false;
        }}
        onKeyDown={(e) => {
          if ((e.target as HTMLElement).matches("input")) return;
          if (e.key === "ArrowRight" || e.key === "PageDown") move(1);
          if (e.key === "ArrowLeft" || e.key === "PageUp") move(-1);
          if (e.key === "Home") setIndex(0);
          if (e.key === "End") setIndex(end);
        }}
      >
        <div className="deck-top">
          <strong>NovaSkill</strong>
          <button className="circle" aria-label="Закрыть презентацию" onClick={() => dialog.current?.close()}>
            <Icon name="close" />
          </button>
        </div>
        <Page index={index} key={index} />
        <div className="deck-nav">
          <span aria-live="polite">
            {index + 1} / {labels.length} · {labels[index]}
          </span>
          <button className="circle" aria-label="Предыдущий слайд" disabled={!index} onClick={() => move(-1)}>
            <Icon name="arrow" className="rotate-180" />
          </button>
          <button
            className="circle"
            aria-label={index === end ? "Завершить показ" : "Следующий слайд"}
            onClick={() => (index === end ? dialog.current?.close() : move(1))}
          >
            <Icon name={index === end ? "close" : "arrow"} />
          </button>
        </div>
      </dialog>
    </>
  );
}
