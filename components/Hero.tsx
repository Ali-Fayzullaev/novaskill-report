"use client";

import { Counter } from "./ui/Counter";
import Image from "next/image";
import { useState } from "react";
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
const photos = ["Менеджер в гарнитуре", "Звонок клиенту", "Обсуждение результатов"];

export function Hero() {
  const [loaded, setLoaded] = useState(false);
  const [slide, setSlide] = useState(0);
  function move(step: number) {
    setSlide((i) => (i + step + photos.length) % photos.length);
  }
  return (
    <>
      <header className="cover">
        <div className="photos">
          {(loaded || slide !== 0 ? photos : photos.slice(0, 1)).map((alt, i) => (
            <Image
              key={alt}
              onLoad={i === 0 ? () => setLoaded(true) : undefined}
              onError={i === 0 ? () => setLoaded(true) : undefined}
              alt={alt}
              aria-hidden={i !== slide}
              className={i === slide ? "current" : ""}
              decoding={i === 0 ? "auto" : "sync"}
              fill
              unoptimized
              fetchPriority={i === 0 ? "high" : "low"}
              loading="eager"
              src={"/office-" + (i + 1) + ".webp"}
            />
          ))}
        </div>
        <div className="wrap">
          <div className="intro">
            <p className="eyebrow">
              Аналитический отчёт <span>/</span> Июнь — август 2026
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
              Переходить от подрядчика к своей команде стоит поэтапно. Начните с горячих заявок в вечернюю
              смену.
            </p>
            <RecommendationButton />
          </div>
          <div className="cover-bottom">
            <a className="scroll-link" href="#metrics">
              <Icon name="arrow" className="rotate-90" />К показателям
            </a>
            <div className="slides" role="group" aria-label="Фотографии отдела">
              <span aria-live="polite">
                0{slide + 1}
                <span className="sr-only"> {photos[slide]}</span>
              </span>
              <div className="rail">
                <i style={{ transform: "translateX(" + slide * 100 + "%)" }} />
              </div>
              <span>0{photos.length}</span>
              <button className="circle" aria-label="Предыдущее фото" onClick={() => move(-1)}>
                <Icon name="arrow" className="rotate-180" />
              </button>
              <button className="circle" aria-label="Следующее фото" onClick={() => move(1)}>
                <Icon name="arrow" />
              </button>
            </div>
          </div>
        </div>
      </header>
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
    </>
  );
}
