"use client";
import { useEffect, useRef } from "react";

import { useReport } from "../ReportState";

export function Counter({ value }: { value: string | number }) {
  const { paused } = useReport();
  const node = useRef<HTMLSpanElement>(null);
  const label = String(value);
  useEffect(() => {
    const el = node.current!;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    if (paused || media.matches) return;
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      function draw(now: number) {
        const progress = Math.min(1, Math.max(0, (now - start) / 750));
        el.textContent =
          progress === 1
            ? label
            : label.replace(/\d+(?:,\d+)?/g, (n) =>
                (Number(n.replace(",", ".")) * (1 - (1 - progress) ** 3))
                  .toFixed(n.includes(",") ? 1 : 0)
                  .replace(".", ","),
              );
        if (progress < 1) frame = requestAnimationFrame(draw);
      }
      frame = requestAnimationFrame(draw);
    });
    observer.observe(el);
    function stop() {
      observer.disconnect();
      cancelAnimationFrame(frame);
      el.textContent = label;
    }
    media.addEventListener("change", stop);
    return () => {
      media.removeEventListener("change", stop);
      stop();
    };
  }, [label, paused]);
  return (
    <>
      <span className="sr-only">{label}</span>
      <span aria-hidden ref={node} className="counter">
        {label}
      </span>
    </>
  );
}
