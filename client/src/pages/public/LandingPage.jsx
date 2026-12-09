import React, { useEffect, useRef, useState } from 'react';
import { LandingNavbar } from '../../components/landing/LandingNavbar';
import { TunnelHero } from '../../components/landing/TunnelHero';
import { HowItWorksSection } from '../../components/landing/HowItWorksSection';
import { ImpactSection } from '../../components/landing/ImpactSection';
import { EmergencyRequestsSection } from '../../components/landing/EmergencyRequestsSection';
import { CompatibilitySection } from '../../components/landing/CompatibilitySection';
import { DonorStoriesSection } from '../../components/landing/DonorStoriesSection';
import { CtaPortalsSection } from '../../components/landing/CtaPortalsSection';
import { LandingFooter } from '../../components/landing/LandingFooter';
import { SPY_SECTION_IDS, useScrollSpy } from '../../hooks/useScrollSpy';

export function LandingPage() {
  const navRef = useRef(null);
  const [selectedGroup, setSelectedGroup] = useState('O-');

  const { activeSection, isNavScrolled, smoothScrollToSection } = useScrollSpy(
    SPY_SECTION_IDS,
    navRef
  );

  useEffect(() => {
    document.body.classList.add('rs-landing-body');
    return () => {
      document.body.classList.remove('rs-landing-body');
    };
  }, []);

  useEffect(() => {
    const hash = window.location.hash ? window.location.hash.replace(/^#/, '') : '';
    if (!hash) return undefined;

    const timer = window.setTimeout(() => {
      smoothScrollToSection(hash, { updateHash: false });
    }, 60);

    return () => window.clearTimeout(timer);
  }, [smoothScrollToSection]);

  return (
    <div className="rs-landing-root">
      <LandingNavbar
        navRef={navRef}
        activeSection={activeSection}
        isNavScrolled={isNavScrolled}
        onNavigateSection={smoothScrollToSection}
      />

      <main>
        <TunnelHero
          onNavigateSection={smoothScrollToSection}
          onSelectBloodGroup={setSelectedGroup}
        />
        <HowItWorksSection />
        <ImpactSection />
        <EmergencyRequestsSection />
        <CompatibilitySection
          selectedGroup={selectedGroup}
          onSelectGroup={setSelectedGroup}
        />
        <DonorStoriesSection />
        <CtaPortalsSection />
      </main>

      <LandingFooter onNavigateSection={smoothScrollToSection} />
    </div>
  );
}
