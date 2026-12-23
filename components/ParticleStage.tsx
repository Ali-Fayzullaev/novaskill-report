"use client";

import { useEffect, useRef, useState } from "react";
import { MONTHS } from "@/lib/data";
import { createCloud } from "@/lib/particles";
import { useReport } from "./ReportState";
import { MonthlyBars } from "./charts/MonthlyBars";

export function ParticleStage() {
  const {
    state: { month },
    update,
  } = useReport();
  const canvas = useRef<HTMLCanvasElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const active = useRef(2);
  const introduced = useRef(false);
  const refresh = useRef<() => void>(() => {});
  useEffect(() => {
    active.current = MONTHS.findIndex((m) => m.id === month);
    refresh.current();
  }, [month]);
  useEffect(() => {
    const surface = canvas.current!;
    const element = box.current!;
    const scene = element.closest(".story") as HTMLElement;
    const target = scene.querySelector<HTMLElement>("#growth-section")!;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const compact = matchMedia("(max-width: 760px)");
    let draw = createCloud(surface, compact.matches);
    let frame = 0,
      visible = true,
      px = 0,
      py = 0,
      x = 0,
      y = 0;
    let travel = 1,
      top = 0;
    let last = -1,
      lastColumn = -1;

    const start = performance.now();
    const assemble = !introduced.current && scrollY < 2 && !paused && !media.matches;
    function render(now: number) {
      frame = 0;
      if (!visible || document.hidden) return;
      const still = media.matches || paused;
      const position = (window.scrollY - top) / travel;
      const entry = assemble && !still ? Math.max(0, 1 - (now - start) / 770) : 0;
      introduced.current = true;
      const progress = still
        ? Number(position > 0.48)
        : Math.min(1, Math.max(0.16 * entry ** 2, (position - 0.045) / 0.76));
      const moving = !still && progress === 0;
      const tx = moving ? px : 0,
        ty = moving ? py : 0;
      const dirty = Math.abs(x - tx) + Math.abs(y - ty) > 0.005;
      if (!dirty && progress === last && active.current === lastColumn) return;
      x += (tx - x) * 0.2;
      y += (ty - y) * 0.2;
      if (progress !== last) {
        const label = Math.max(0, (progress - 0.83) / 0.17);
        element.style.setProperty("--chart", String(label));
        element.style.setProperty("--light", String(Math.max(0, 1 - progress * 2.4)));
        element.classList.toggle("charted", progress > 0.83);
      }
      draw?.(progress, x, y, active.current);
      last = progress;
      lastColumn = active.current;
      if (dirty || entry > 0) queue();
    }
    function queue() {
      if (!frame && visible && !document.hidden) frame = requestAnimationFrame(render);
    }
    function measure() {
      const w = Math.round(Math.min(1400, surface.clientWidth * Math.min(devicePixelRatio, 1.65)));
      if (surface.width !== w) {
        surface.width = w;
        surface.height = Math.round(w * 0.84);
      }
      top = scene.getBoundingClientRect().top + scrollY;
      travel =
        target.offsetTop -
        parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) -
        (parseFloat(getComputedStyle(target).scrollMarginTop) || 0);
      last = -1;
      queue();
    }
    function mouse(event: PointerEvent) {
      if (event.pointerType !== "mouse" || paused || media.matches || compact.matches || !visible) return;
      px = (event.clientX / innerWidth) * 2 - 1;
      py = (event.clientY / innerHeight) * 2 - 1;
      queue();
    }
    function reset() {
      px = 0;
      py = 0;
      queue();
    }
    function resizeCloud() {
      draw = createCloud(surface, compact.matches);
      measure();
    }
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) queue();
    });
    const resize = new ResizeObserver(measure);
    resize.observe(scene);
    resize.observe(surface);
    intersection.observe(element);
    scene.addEventListener("pointermove", mouse);
    scene.addEventListener("pointerleave", reset);
    window.addEventListener("scroll", queue, { passive: true });
    document.addEventListener("visibilitychange", queue);
    media.addEventListener("change", reset);
    compact.addEventListener("change", resizeCloud);
    refresh.current = queue;
    measure();
    element.classList.toggle("has-cloud", !!draw);
    return () => {
      cancelAnimationFrame(frame);
      intersection.disconnect();
      resize.disconnect();
      scene.removeEventListener("pointermove", mouse);
      scene.removeEventListener("pointerleave", reset);
      window.removeEventListener("scroll", queue);
      document.removeEventListener("visibilitychange", queue);
      media.removeEventListener("change", reset);
      compact.removeEventListener("change", resizeCloud);
    };
  }, [paused]);
  return (
    <div className="art-track">
      <div className={paused ? "art paused" : "art"} ref={box}>
        <div className="constellation">
          <div className="orbits" aria-hidden>
            <i />
            <i />
            <i />
          </div>
          <canvas ref={canvas} aria-hidden />
          <MonthlyBars selected={month} onChange={(month) => update({ month })} />
        </div>
        <button
          className="motion"
          type="button"
          aria-label={paused ? "Включить анимацию" : "Приостановить анимацию"}
          onClick={() => setPaused(!paused)}
        >
          <svg viewBox="0 0 20 20" width="18" height="18" fill="currentColor" aria-hidden>
            <path d={paused ? "M5 3 17 10 5 17Z" : "M5 4h3v12H5zM12 4h3v12h-3z"} />
          </svg>
        </button>
      </div>
    </div>
  );
}
