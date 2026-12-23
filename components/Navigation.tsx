"use client";

import { useEffect, useRef, useState } from "react";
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
  const [dark, setDark] = useState(false);
  function theme(next: boolean) {
    document.documentElement.dataset.theme = next ? "dark" : "light";
    setDark(next);
    try {
      localStorage.setItem("nova-theme", next ? "dark" : "light");
    } catch {}
  }
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("top");
  const toggle = useRef<HTMLButtonElement>(null);
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    const init = requestAnimationFrame(() => setDark(document.documentElement.dataset.theme === "dark"));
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
      cancelAnimationFrame(init);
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
            title={dark ? "Светлая тема" : "Тёмная тема"}
            aria-label={dark ? "Светлая тема" : "Тёмная тема"}
            className="theme-button"
            onClick={() => theme(!dark)}
          >
            <Icon name={dark ? "sun" : "moon"} />
          </button>
          <Presentation />
        </div>
      </div>
    </nav>
  );
}
