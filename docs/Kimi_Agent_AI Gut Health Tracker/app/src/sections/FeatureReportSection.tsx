import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Gauge, Utensils, Calendar } from 'lucide-react';
import { GradientBlob } from '../components/GradientBlob';

gsap.registerPlugin(ScrollTrigger);

export const FeatureReportSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Card entrance animation
      gsap.fromTo(
        cardRef.current,
        { x: '12vw', rotation: 2, opacity: 0 },
        {
          x: 0,
          rotation: 0,
          opacity: 1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
            end: 'top 35%',
            scrub: 0.5,
          },
        }
      );

      // Content animation
      if (contentRef.current) {
        const elements = contentRef.current.querySelectorAll('.animate-item');
        gsap.fromTo(
          elements,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            stagger: 0.08,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 75%',
              end: 'top 40%',
              scrub: 0.5,
            },
          }
        );
      }

      // Image animation
      gsap.fromTo(
        imageRef.current,
        { x: '-14vw', scale: 0.95, opacity: 0 },
        {
          x: 0,
          scale: 1,
          opacity: 1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 75%',
            end: 'top 40%',
            scrub: 0.5,
          },
        }
      );

      // Exit animation
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'center center',
        end: 'bottom top',
        scrub: 0.5,
        onUpdate: (self) => {
          const progress = self.progress;
          if (progress > 0.5 && cardRef.current) {
            const exitProgress = (progress - 0.5) * 2;
            gsap.set(cardRef.current, {
              x: -exitProgress * 10 + 'vw',
              rotation: -exitProgress * 2,
              opacity: 1 - exitProgress * 0.75,
            });
          }
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const features = [
    { icon: Gauge, text: 'Transit score + zone (slow / optimal / fast)' },
    { icon: Utensils, text: 'Likely triggers + easy swaps' },
    { icon: Calendar, text: '7-day starter plan' },
  ];

  return (
    <section
      ref={sectionRef}
      id="features"
      className="relative min-h-screen flex items-center justify-center py-20"
    >
      {/* Background blobs */}
      <GradientBlob
        variant="pink"
        className="-left-[10vw] -top-[8vh] w-[36vw] h-[36vw]"
        style={{ opacity: 0.45 }}
        animate={false}
      />
      <GradientBlob
        variant="violet"
        className="-right-[10vw] -bottom-[18vh] w-[44vw] h-[44vw] animation-delay-2000"
        style={{ opacity: 0.4 }}
        animate={false}
      />

      {/* Dotted grid */}
      <div className="absolute inset-0 dotted-grid opacity-20 pointer-events-none" />

      {/* Feature Card */}
      <div
        ref={cardRef}
        className="relative z-10 w-full max-w-[980px] mx-6 lg:mx-auto card-white p-8 md:p-12"
      >
        <div className="grid lg:grid-cols-2 gap-10 items-center">
          {/* Image (left side) */}
          <div ref={imageRef} className="relative flex justify-center lg:justify-start order-2 lg:order-1">
            <div className="relative w-full max-w-[320px] md:max-w-[360px]">
              <img
                src="/images/report-stack.jpg"
                alt="Personalized gut health report"
                className="w-full h-auto rounded-2xl shadow-card"
              />
              {/* Decorative elements */}
              <div className="absolute -top-6 -left-6 w-24 h-24 bg-gut-pink/30 rounded-full blur-xl" />
              <div className="absolute -bottom-4 -right-4 w-20 h-20 bg-gut-lavender/30 rounded-full blur-xl" />
            </div>
          </div>

          {/* Content (right side) */}
          <div ref={contentRef} className="order-1 lg:order-2">
            <h2 className="animate-item text-3xl md:text-4xl lg:text-[42px] font-heading font-bold text-gut-text leading-tight mb-4">
              Your gut report. Finally readable.
            </h2>
            <p className="animate-item text-gut-muted text-base md:text-lg leading-relaxed mb-6">
              We translate your transit time into a simple score. Then we map
              what it means for bloating, energy, skin, and mood.
            </p>

            {/* Feature list */}
            <ul className="space-y-3 mb-8">
              {features.map((feature, index) => (
                <li
                  key={index}
                  className="animate-item flex items-center gap-3 text-gut-text"
                >
                  <div className="w-8 h-8 rounded-full bg-gut-accent/10 flex items-center justify-center flex-shrink-0">
                    <feature.icon className="w-4 h-4 text-gut-accent" />
                  </div>
                  <span className="text-sm md:text-base">{feature.text}</span>
                </li>
              ))}
            </ul>

            <button className="animate-item btn-primary flex items-center gap-2">
              See a Sample Report
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeatureReportSection;
