"use client";

import { ParticleFigure } from "./ParticleFigure";
import Image from "next/image";
import { useState } from "react";
import { Icon } from "./ui/Icon";
import { SPEED } from "@/lib/data";

const images = [
  ["evening", "Вечерняя смена"],
  ["office-1", "Менеджер в гарнитуре"],
  ["office-2", "Звонок клиенту"],
];
const { hours, minutes } = SPEED.medianFirstTouch;

export function EveningScene() {
  const [index, setIndex] = useState(0);
  function advance(step: number) {
    setIndex((i) => (i + step + images.length) % images.length);
  }
  return (
    <div className="night reveal">
      <div className="night-photos">
        {images.map(([file, alt], i) => (
          <Image
            key={file}
            src={"/" + file + ".webp"}
            alt={alt}
            fill
            unoptimized
            loading="lazy"
            className={index === i ? "active" : ""}
            aria-hidden={index !== i}
          />
        ))}
      </div>
      <div className="night-copy">
        <p className="eyebrow">02 / Скорость ответа</p>
        <h2 id="speed">Первый ответ через</h2>
        <p className="duration">
          <b>{hours}</b>
          <span> ч </span>
          <b>{minutes}</b>
          <span> мин</span>
          <ParticleFigure scene="time" />
        </p>
        <p>Это медиана. Половина клиентов ждёт первого касания столько же или дольше.</p>
        <div className="ticks" aria-hidden>
          {Array.from({ length: 61 }, (_, i) => (
            <i key={i} className={i % 5 === 0 ? "major" : ""} />
          ))}
        </div>
      </div>
      <div className="gallery-controls">
        <span aria-live="polite">
          0{index + 1} / 0{images.length}
          <span className="sr-only">{images[index][1]}</span>
        </span>
        <button className="circle" aria-label="Предыдущее фото" onClick={() => advance(-1)}>
          <Icon name="arrow" className="rotate-180" />
        </button>
        <button className="circle" aria-label="Следующее фото" onClick={() => advance(1)}>
          <Icon name="arrow" />
        </button>
      </div>
    </div>
  );
}
