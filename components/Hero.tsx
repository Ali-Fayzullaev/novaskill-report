"use client";

import { Counter } from "./ui/Counter";
import { RecommendationButton } from "./RecommendationModal";
import { Icon } from "./ui/Icon";
import { paidShare, staffing } from "@/lib/calc";
import { EVENING, SPEED } from "@/lib/data";

const { hours, minutes } = SPEED.medianFirstTouch;
const facts = [
  ["clock", hours + " ч " + minutes + " мин", "Медиана первого ответа", "speed"],
  ["moon", EVENING.sharePct + "%", "Контактов с " + EVENING.from + " до " + EVENING.to, "speed"],
  ["chart", paidShare("hot") + "%", "Оплат по горячим заявкам", "funnel"],
  ["team", staffing.reserveMin + "–" + staffing.reserveMax, "Менеджеров с учётом резерва", "staffing"],
] as const;
export function Hero() {
  return (
    <header className="opening">
      <div className="wrap">
        <div className="intro">
          <p className="eyebrow">
            Отчёт NovaSkill <span>/</span> Июнь — август 2026
          </p>
          <h1>
            <span>
              <b>Свой</b> <b>отдел</b>
            </span>{" "}
            <span>
              <b>
                продаж<i>.</i>
              </b>
            </span>
          </h1>
          <p className="summary">
            Переходите от подрядчика к своей команде поэтапно. Начните с горячих заявок в вечернюю смену.
          </p>
          <RecommendationButton />
        </div>
        <a className="scroll-link" href="#growth-section">
          <Icon name="arrow" className="rotate-90" />
          Листайте вниз
        </a>
      </div>
    </header>
  );
}

export function Highlights() {
  return (
    <div id="metrics" className="wrap highlights reveal">
      {facts.map(([icon, value, label, section]) => (
        <a key={label} href={"#" + section + "-section"}>
          <Icon name={icon} />
          <strong>
            <Counter value={value} />
          </strong>
          <span>{label}</span>
        </a>
      ))}
    </div>
  );
}
