import { FunnelSection } from "@/components/FunnelSection";
import { GrowthSection } from "@/components/GrowthSection";
import { Hero } from "@/components/Hero";
import { RecommendationProvider } from "@/components/RecommendationModal";
import { RecommendationSection } from "@/components/RecommendationSection";
import { SpeedSection } from "@/components/SpeedSection";
import { StaffingSection } from "@/components/StaffingSection";

export default function Page() {
  return (
    <RecommendationProvider>
      <nav className="glass-nav sticky top-0 z-20 border-b border-line">
        <div className="mx-auto flex max-w-[1180px] items-center justify-between px-4 py-3 sm:px-6">
          <a href="#top" className="flex items-center gap-2 font-semibold tracking-tight"><span className="grid size-8 place-items-center rounded-xl bg-accent text-sm text-white shadow-lg shadow-accent/20">N</span> NovaSkill <span className="hidden text-xs font-normal text-muted sm:inline">/ decision report</span></a>
          <div className="hidden items-center gap-5 text-sm text-muted md:flex"><a className="transition hover:text-accent" href="#growth-section">Поток</a><a className="transition hover:text-accent" href="#speed-section">Скорость</a><a className="transition hover:text-accent" href="#funnel-section">Воронка</a><a className="transition hover:text-accent" href="#staffing-section">Штат</a></div>
          <span className="rounded-full bg-status-balance-soft px-3 py-1 text-xs font-medium text-status-balance">● Данные обновлены</span>
        </div>
      </nav>
      <main id="top" className="dashboard-shell mx-auto flex max-w-[1180px] flex-col gap-14 px-4 py-8 sm:gap-20 sm:px-6 sm:py-14">
        <Hero />
        <GrowthSection />
        <SpeedSection />
        <FunnelSection />
        <StaffingSection />
        <RecommendationSection />
      </main>
      <footer className="mx-auto max-w-[1180px] border-t border-line px-4 py-8 text-sm text-muted sm:px-6">
        Компания и цифры условные: тестовое задание. Период наблюдения: июнь–август 2026 года.
      </footer>
    </RecommendationProvider>
  );
}
