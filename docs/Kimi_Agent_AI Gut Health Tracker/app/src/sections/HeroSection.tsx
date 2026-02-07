import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Sparkles } from 'lucide-react';
import { GradientBlob } from '../components/GradientBlob';

gsap.registerPlugin(ScrollTrigger);

export const HeroSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const subheadlineRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const trustRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Initial load animation
      const loadTl = gsap.timeline({ delay: 0.2 });

      // Card entrance
      loadTl.fromTo(
        cardRef.current,
        { y: 40, scale: 0.98, opacity: 0 },
        { y: 0, scale: 1, opacity: 1, duration: 0.9, ease: 'power2.out' }
      );

      // Headline words stagger
      if (headlineRef.current) {
        const words = headlineRef.current.querySelectorAll('.word');
        loadTl.fromTo(
          words,
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.5, stagger: 0.03, ease: 'power2.out' },
          '-=0.5'
        );
      }

      // Subheadline
      loadTl.fromTo(
        subheadlineRef.current,
        { y: 12, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, ease: 'power2.out' },
        '-=0.3'
      );

      // CTA buttons
      if (ctaRef.current) {
        const buttons = ctaRef.current.querySelectorAll('button');
        loadTl.fromTo(
          buttons,
          { y: 12, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.4, stagger: 0.08, ease: 'power2.out' },
          '-=0.2'
        );
      }

      // Trust text
      loadTl.fromTo(
        trustRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.4 },
        '-=0.1'
      );

      // Scroll-driven exit animation
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top top',
        end: 'bottom top',
        scrub: 0.5,
        onUpdate: (self) => {
          const progress = self.progress;
          if (progress > 0.5 && cardRef.current) {
            const exitProgress = (progress - 0.5) * 2;
            gsap.set(cardRef.current, {
              y: -exitProgress * 10 + 'vh',
              x: exitProgress * 6 + 'vw',
              rotation: exitProgress * 2,
              opacity: 1 - exitProgress * 0.75,
            });
          }
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const scrollToSection = (id: string) => {
    const element = document.querySelector(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      ref={sectionRef}
      className="relative min-h-screen flex items-center justify-center pt-[72px] pb-16"
    >
      {/* Background blobs */}
      <GradientBlob
        variant="lavender"
        className="-left-[10vw] -top-[18vh] w-[42vw] h-[42vw]"
        style={{ opacity: 0.55 }}
      />
      <GradientBlob
        variant="violet"
        className="-right-[12vw] top-[10vh] w-[38vw] h-[38vw] animation-delay-2000"
        style={{ opacity: 0.45 }}
        animate={false}
      />
      <GradientBlob
        variant="pink"
        className="left-[18vw] -bottom-[22vh] w-[46vw] h-[46vw] animation-delay-4000"
        style={{ opacity: 0.35 }}
        animate={false}
      />

      {/* Dotted grid */}
      <div className="absolute inset-0 dotted-grid opacity-20 pointer-events-none" />

      {/* Hero Card */}
      <div
        ref={cardRef}
        className="relative z-10 w-full max-w-[920px] mx-6 lg:mx-auto card-white p-8 md:p-12 lg:p-14"
      >
        {/* Micro label */}
        <div className="flex items-center justify-center gap-2 mb-6">
          <Sparkles className="w-4 h-4 text-gut-accent" />
          <span className="micro-label">AI Gut Health Companion</span>
        </div>

        {/* Headline */}
        <h1
          ref={headlineRef}
          className="text-4xl md:text-5xl lg:text-6xl font-heading font-bold text-center text-gut-text leading-[1.05] mb-6"
        >
          <span className="word inline-block">Understand</span>{' '}
          <span className="word inline-block">your</span>{' '}
          <span className="word inline-block">gut.</span>{' '}
          <span className="word inline-block text-gut-accent">One</span>{' '}
          <span className="word inline-block text-gut-accent">simple</span>{' '}
          <span className="word inline-block text-gut-accent">test.</span>
        </h1>

        {/* Subheadline */}
        <p
          ref={subheadlineRef}
          className="text-center text-gut-muted text-base md:text-lg max-w-[640px] mx-auto mb-8 leading-relaxed"
        >
          Take the at-home transit-time test, get a personalized report, and chat
          with your AI coach to build a diet that actually fits your microbiome.
        </p>

        {/* CTA Buttons */}
        <div ref={ctaRef} className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8">
          <button
            onClick={() => scrollToSection('#test')}
            className="btn-primary flex items-center gap-2 w-full sm:w-auto justify-center"
          >
            Take the Test
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => scrollToSection('#how-it-works')}
            className="btn-secondary w-full sm:w-auto"
          >
            See How It Works
          </button>
        </div>

        {/* Trust text */}
        <p
          ref={trustRef}
          className="text-center text-sm text-gut-muted"
        >
          Trusted by <span className="font-semibold text-gut-text">12,000+</span> people improving digestion, energy, and skin.
        </p>
      </div>
    </section>
  );
};

export default HeroSection;
