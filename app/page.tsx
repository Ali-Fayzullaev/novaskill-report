import { ReportProvider } from "@/components/ReportState";
import { Navigation, Brand } from "@/components/Navigation";
import { Icon } from "@/components/ui/Icon";
import { FunnelSection } from "@/components/FunnelSection";
import { GrowthSection } from "@/components/GrowthSection";
import { Hero } from "@/components/Hero";
import { RecommendationProvider } from "@/components/RecommendationModal";
import { RecommendationSection } from "@/components/RecommendationSection";
import { SpeedSection } from "@/components/SpeedSection";
import { StaffingSection } from "@/components/StaffingSection";

export default function Page() {
  return (
    <ReportProvider>
      <RecommendationProvider>
        <Navigation />
        <main id="top">
          <Hero />
          <GrowthSection />
          <SpeedSection />
          <FunnelSection />
          <StaffingSection />
          <RecommendationSection />
        </main>
        <footer>
          <div className="wrap">
            <Brand />
            <p>Июнь — август 2026 · Учебный отчёт по условным данным CRM, телефонии и платформы курсов.</p>
            <a href="#top" className="circle" aria-label="Наверх">
              <Icon name="arrow" className="-rotate-90" />
            </a>
          </div>
        </footer>
      </RecommendationProvider>
    </ReportProvider>
  );
}
