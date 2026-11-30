import { DualExperienceSection } from '@/features/home/components/DualExperienceSection';
import { FinalCtaSection } from '@/features/home/components/FinalCtaSection';
import { HeroSection } from '@/features/home/components/HeroSection';
import { HomeFooter } from '@/features/home/components/HomeFooter';
import { HomeNavbar } from '@/features/home/components/HomeNavbar';
import { InteractiveDemoSection } from '@/features/home/components/InteractiveDemoSection';
import { NocturnaLoreSection } from '@/features/home/components/NocturnaLoreSection';
import { PurposeBentoSection } from '@/features/home/components/PurposeBentoSection';
import { SystemsShowcaseSection } from '@/features/home/components/SystemsShowcaseSection';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-obsidian text-parchment flex flex-col">
      <HomeNavbar />
      <main className="flex-1">
        <HeroSection />
        <InteractiveDemoSection />
        <PurposeBentoSection />
        <NocturnaLoreSection />
        <DualExperienceSection />
        <SystemsShowcaseSection />
        <FinalCtaSection />
      </main>
      <HomeFooter />
    </div>
  );
}
