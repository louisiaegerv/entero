import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Mail } from 'lucide-react';
import { GradientBlob } from '../components/GradientBlob';

gsap.registerPlugin(ScrollTrigger);

export const FinalCTASection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const footerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Card entrance animation
      gsap.fromTo(
        cardRef.current,
        { y: '12vh', scale: 0.98, opacity: 0 },
        {
          y: 0,
          scale: 1,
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
          { y: 18, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            stagger: 0.06,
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

      // Footer animation
      gsap.fromTo(
        footerRef.current,
        { opacity: 0 },
        {
          opacity: 1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 60%',
            end: 'top 30%',
            scrub: 0.5,
          },
        }
      );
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
      className="relative min-h-screen flex flex-col items-center justify-center py-20 bg-gut-dark"
    >
      {/* Background blobs */}
      <GradientBlob
        variant="dark"
        className="-left-[12vw] -top-[10vh] w-[44vw] h-[44vw]"
        style={{ opacity: 0.35 }}
        animate={false}
      />
      <GradientBlob
        variant="violet"
        className="-right-[10vw] -bottom-[14vh] w-[40vw] h-[40vw] animation-delay-2000"
        style={{ opacity: 0.3 }}
        animate={false}
      />

      {/* CTA Card */}
      <div
        ref={cardRef}
        className="relative z-10 w-full max-w-[760px] mx-6 lg:mx-auto card-white p-8 md:p-12 mb-16"
      >
        <div ref={contentRef} className="text-center">
          <h2 className="animate-item text-3xl md:text-4xl lg:text-[44px] font-heading font-bold text-gut-text leading-tight mb-4">
            Ready to feel better?
          </h2>
          <p className="animate-item text-gut-muted text-base md:text-lg leading-relaxed mb-8 max-w-[480px] mx-auto">
            Take the test today. Get your report. Start the conversation.
          </p>

          <div className="animate-item flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => scrollToSection('#test')}
              className="btn-primary flex items-center gap-2 w-full sm:w-auto justify-center"
            >
              Take the Test
              <ArrowRight className="w-4 h-4" />
            </button>
            <a
              href="mailto:support@gutguardian.ai"
              className="btn-secondary flex items-center gap-2 w-full sm:w-auto justify-center"
            >
              <Mail className="w-4 h-4" />
              Contact Support
            </a>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer
        ref={footerRef}
        className="relative z-10 w-full max-w-[1100px] mx-auto px-6 lg:px-[6vw]"
      >
        <div className="border-t border-white/10 pt-8">
          <div className="grid md:grid-cols-3 gap-8 items-center">
            {/* Logo */}
            <div className="text-center md:text-left">
              <span className="font-heading font-bold text-xl text-white">
                GutGuardian
              </span>
              <p className="text-white/50 text-sm mt-1">
                AI-powered gut health companion
              </p>
            </div>

            {/* Links */}
            <div className="flex items-center justify-center gap-6">
              <button className="text-white/70 hover:text-white text-sm transition-colors">
                Privacy
              </button>
              <button className="text-white/70 hover:text-white text-sm transition-colors">
                Terms
              </button>
              <button
                onClick={() => scrollToSection('#faq')}
                className="text-white/70 hover:text-white text-sm transition-colors"
              >
                FAQ
              </button>
            </div>

            {/* Contact */}
            <div className="text-center md:text-right">
              <a
                href="mailto:support@gutguardian.ai"
                className="text-white/70 hover:text-white text-sm transition-colors"
              >
                support@gutguardian.ai
              </a>
              <p className="text-white/50 text-xs mt-2">
                © 2026 GutGuardian AI
              </p>
            </div>
          </div>
        </div>
      </footer>
    </section>
  );
};

export default FinalCTASection;
