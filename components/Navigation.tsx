"use client";

import { useEffect, useRef, useState } from "react";
import { useReport } from "./ReportState";
import { Presentation } from "./Presentation";
import { Icon } from "./ui/Icon";

const links = [
  ["top", "Обзор"],
  ["growth-section", "Динамика"],
  ["speed-section", "Скорость"],
  ["funnel-section", "Воронка"],
  ["staffing-section", "Штат"],
  ["recommendation-section", "План перехода"],
];

export function Brand() {
  return (
    <a className="brand" href="#top">
      NovaSkill
    </a>
  );
}

export function Navigation() {
  const { paused, toggleMotion } = useReport();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("top");
  const toggle = useRef<HTMLButtonElement>(null);
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    const bar = nav.current!;
    const sections = links.map(([id]) => document.getElementById(id)!);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            entry.target.classList.add("entered");
            observer.unobserve(entry.target);
          }
      },
      { rootMargin: "0px 0px -4%" },
    );
    document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

    function update() {
      const distance = document.documentElement.scrollHeight - innerHeight;
      const current = sections
        .filter(
          (el) =>
            el.getBoundingClientRect().top <=
            innerHeight * 0.32 +
              (el.id === "growth-section" ? parseFloat(getComputedStyle(el).scrollMarginTop) || 0 : 0),
        )
        .at(-1);
      setActive(scrollY >= distance - 2 ? sections.at(-1)!.id : (current?.id ?? "top"));
      bar.classList.toggle("scrolled", scrollY > 26);
      bar.style.setProperty("--progress", String(scrollY / Math.max(1, distance)));
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return (
    <nav
      ref={nav}
      aria-label="Разделы отчёта"
      className={open ? "navigation expanded" : "navigation"}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
      onClick={(e) => {
        if ((e.target as Element).closest("a,.tools")) setOpen(false);
      }}
    >
      <div className="wrap">
        <Brand />
        <button
          ref={toggle}
          className="menu circle"
          aria-controls="links"
          aria-expanded={open}
          aria-label={open ? "Закрыть меню" : "Открыть меню"}
          onClick={() => setOpen(!open)}
        >
          <Icon name={open ? "close" : "menu"} />
        </button>
        <div id="links">
          {links.map(([id, label]) => (
            <a key={id} href={"#" + id} aria-current={id === active ? "location" : undefined}>
              {label}
            </a>
          ))}
        </div>
        <div className="tools">
          <button
            className="motion"
            title={paused ? "Включить анимацию" : "Приостановить анимацию"}
            aria-label={paused ? "Включить анимацию" : "Приостановить анимацию"}
            onClick={toggleMotion}
          >
            <svg viewBox="0 0 20 20" width="18" height="18" fill="currentColor" aria-hidden>
              <path d={paused ? "M5 3 17 10 5 17Z" : "M5 4h3v12H5zM12 4h3v12h-3z"} />
            </svg>
          </button>
          <Presentation />
        </div>
      </div>
    </nav>
  );
}
