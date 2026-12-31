import Header from '@/components/layout/Header';
import FAQSection from '@/components/sections/FAQSection';
import FeaturesSection from '@/components/sections/FeaturesSection';
import HeroSection from '@/components/sections/HeroSection';
import HowItWorksSection from '@/components/sections/HowItWorksSection';
import InfoGridSection from '@/components/sections/InfoGridSection';
import LeaderboardSection from '@/components/sections/LeaderboardSection';
import LunarCircleSection from '@/components/sections/LunarCircleSection';
import ProfilesSection from '@/components/sections/ProfilesSection';
import SecuritySection from '@/components/sections/SecuritySection';
import { FloatingEnterAppButton } from '@/components/ui/FloatingEnterAppButton';
import ScrollToTopButton from '@/components/ui/ScrollToTopButton';
import { Snow } from '@/components/ui/Snow';
import { WrappedNotice } from '@/components/ui/WrappedNotice';
import { SectionTracker } from '@/utils/sectionTracker';

export default function Home() {
  return (
    <main className='relative'>
      <Header />
      <SectionTracker sectionId='hero' sectionName='Hero Section'>
        <HeroSection />
      </SectionTracker>
      <SectionTracker sectionId='info' sectionName='Info Grid Section'>
        <InfoGridSection />
      </SectionTracker>
      <SectionTracker sectionId='features' sectionName='Features Section'>
        <FeaturesSection />
      </SectionTracker>
      <SectionTracker sectionId='explore' sectionName='How It Works Section'>
        <HowItWorksSection />
      </SectionTracker>
      <SectionTracker sectionId='stats' sectionName='Lunar Circle Section'>
        <LunarCircleSection />
      </SectionTracker>
      <SectionTracker sectionId='security' sectionName='Security Section'>
        <SecuritySection />
      </SectionTracker>
      <SectionTracker sectionId='faq' sectionName='FAQ Section'>
        <FAQSection />
      </SectionTracker>
      <SectionTracker sectionId='profiles' sectionName='Profiles Section'>
        <ProfilesSection />
      </SectionTracker>
      <SectionTracker sectionId='leaderboard' sectionName='Leaderboard Section'>
        <LeaderboardSection />
      </SectionTracker>
      <FloatingEnterAppButton />
      <ScrollToTopButton />
      <WrappedNotice />
      <Snow />
    </main>
  );
}
