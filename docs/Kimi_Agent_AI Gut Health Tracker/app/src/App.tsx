import { useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './App.css';

// Components
import { Navigation } from './components/Navigation';

// Sections
import { HeroSection } from './sections/HeroSection';
import { FeatureTestSection } from './sections/FeatureTestSection';
import { FeatureReportSection } from './sections/FeatureReportSection';
import { FeatureChatSection } from './sections/FeatureChatSection';
import { FeatureTrackingSection } from './sections/FeatureTrackingSection';
import { HowItWorksSection } from './sections/HowItWorksSection';
import { TestimonialsSection } from './sections/TestimonialsSection';
import { PricingSection } from './sections/PricingSection';
import { FAQSection } from './sections/FAQSection';
import { FinalCTASection } from './sections/FinalCTASection';

gsap.registerPlugin(ScrollTrigger);

function App() {
  useEffect(() => {
    // Configure ScrollTrigger defaults
    ScrollTrigger.defaults({
      toggleActions: 'play none none reverse',
    });

    // Refresh ScrollTrigger on load
    ScrollTrigger.refresh();

    // Handle reduced motion preference
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion) {
      gsap.globalTimeline.timeScale(0);
    }

    return () => {
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    };
  }, []);

  return (
    <div className="relative">
      {/* Navigation */}
      <Navigation />

      {/* Main Content */}
      <main className="relative">
        {/* Section 1: Hero */}
        <div className="relative z-10">
          <HeroSection />
        </div>

        {/* Section 2: Feature - Transit Time Test */}
        <div className="relative z-20">
          <FeatureTestSection />
        </div>

        {/* Section 3: Feature - Personal Report */}
        <div className="relative z-30">
          <FeatureReportSection />
        </div>

        {/* Section 4: Feature - AI Chat */}
        <div className="relative z-40">
          <FeatureChatSection />
        </div>

        {/* Section 5: Feature - Progress Tracking */}
        <div className="relative z-50">
          <FeatureTrackingSection />
        </div>

        {/* Section 6: How It Works */}
        <div className="relative z-[60]">
          <HowItWorksSection />
        </div>

        {/* Section 7: Testimonials */}
        <div className="relative z-[70]">
          <TestimonialsSection />
        </div>

        {/* Section 8: Pricing */}
        <div className="relative z-[80]">
          <PricingSection />
        </div>

        {/* Section 9: FAQ */}
        <div className="relative z-[85]">
          <FAQSection />
        </div>

        {/* Section 10: Final CTA + Footer */}
        <div className="relative z-[90]">
          <FinalCTASection />
        </div>
      </main>
    </div>
  );
}

export default App;
