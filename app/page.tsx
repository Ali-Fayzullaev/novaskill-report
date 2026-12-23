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
      <main className="mx-auto flex max-w-[1100px] flex-col gap-14 px-4 py-6 sm:gap-20 sm:px-6 sm:py-12">
        <Hero />
        <GrowthSection />
        <SpeedSection />
        <FunnelSection />
        <StaffingSection />
        <RecommendationSection />
      </main>
      <footer className="mx-auto max-w-[1100px] px-4 pb-10 text-sm text-muted sm:px-6">
        Компания и цифры условные: тестовое задание. Период наблюдения: июнь–август 2026 года.
      </footer>
    </RecommendationProvider>
  );
}
