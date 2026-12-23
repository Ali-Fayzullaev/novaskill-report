"use client";

import { useEffect, useRef } from "react";
import { createFigure, type Scene } from "@/lib/particleFigures";
import { EVENING } from "@/lib/data";
import { useReport } from "./ReportState";

type Props = { scene: Scene; value?: number; required?: number };

export function ParticleFigure({ scene, value = 1, required = 0 }: Props) {
  const counter = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const { paused } = useReport();
  const settings = useRef({ value, required, paused });
  const refresh = useRef(() => {});
  useEffect(() => {
    settings.current = { value, required, paused };
    refresh.current();
  }, [value, required, paused]);

  useEffect(() => {
    const el = canvas.current!;
    const context = el.getContext("2d");
    if (!context) return;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = { x: 0, y: 0, power: 0 };
    let frame = 0,
      visible = false;
    let figure: ReturnType<typeof createFigure> | undefined;
    function queue() {
      if (!frame && visible && !document.hidden) frame = requestAnimationFrame(paint);
    }
    function paint(now: number) {
      frame = 0;
      if (!visible || document.hidden || !figure) return;
      const still = media.matches || settings.current.paused;
      if (still) pointer.power = 0;
      const { moving, progress } = figure.draw(now, still, pointer);
      if (counter.current) {
        const label = Math.round(progress * EVENING.sharePct) + "%";
        if (counter.current.textContent !== label) counter.current.textContent = label;
      }
      el.classList.add("drawn");
      if (moving || pointer.power > 0) queue();
      pointer.power = Math.max(0, pointer.power - 0.045);
    }
    function change(entry = false) {
      const { value, required } = settings.current;
      figure?.set(value, required, entry);
      queue();
    }
    function measure() {
      if (!visible) return;
      const scale = Math.min(2, devicePixelRatio, 1440 / el.clientWidth);
      const w = Math.round(el.clientWidth * scale),
        h = Math.round(el.clientHeight * scale);
      if (w !== el.width || h !== el.height) {
        el.width = w;
        el.height = h;
        queue();
      }
    }
    function hover(event: PointerEvent) {
      if (event.pointerType !== "mouse" || media.matches || settings.current.paused) return;
      pointer.x = event.offsetX / el.clientWidth;
      pointer.y = event.offsetY / el.clientHeight;
      pointer.power = 1;
      queue();
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        const show = entry.isIntersecting && entry.intersectionRatio >= 0.08;
        if (visible === show) return;
        visible = show;
        if (!show) return;
        measure();
        figure ??= createFigure(el, scene, context);
        change(true);
      },
      { threshold: [0, 0.08] },
    );
    const resize = new ResizeObserver(measure);
    resize.observe(el);
    observer.observe(el);
    refresh.current = () => change();
    media.addEventListener("change", queue);
    el.addEventListener("pointermove", hover);
    document.addEventListener("visibilitychange", queue);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resize.disconnect();
      media.removeEventListener("change", queue);
      el.removeEventListener("pointermove", hover);
      document.removeEventListener("visibilitychange", queue);
    };
  }, [scene]);
  return (
    <>
      <canvas className={"figure figure-" + scene} ref={canvas} aria-hidden />
      {scene === "ring" && (
        <strong>
          <span className="sr-only">{EVENING.sharePct}%</span>
          <span ref={counter} aria-hidden>
            {EVENING.sharePct}%
          </span>
        </strong>
      )}
    </>
  );
}
