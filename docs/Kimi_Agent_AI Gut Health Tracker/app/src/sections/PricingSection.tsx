import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Check, Sparkles } from 'lucide-react';
import { GradientBlob } from '../components/GradientBlob';

gsap.registerPlugin(ScrollTrigger);

interface PricingPlanProps {
  name: string;
  price: string;
  period?: string;
  features: string[];
  cta: string;
  recommended?: boolean;
  delay: number;
}

const PricingPlan: React.FC<PricingPlanProps> = ({
  name,
  price,
  period,
  features,
  cta,
  recommended = false,
}) => (
  <div
    className={`pricing-plan relative p-6 md:p-8 rounded-3xl border transition-all duration-300 hover:-translate-y-1 ${
      recommended
        ? 'bg-gut-accent text-white border-gut-accent shadow-lg'
        : 'bg-white text-gut-text border-black/[0.06] shadow-card hover:shadow-card-hover'
    }`}
  >
    {recommended && (
      <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-white text-gut-accent text-xs font-semibold rounded-full flex items-center gap-1">
        <Sparkles className="w-3 h-3" />
        Recommended
      </div>
    )}

    <h3
      className={`text-lg font-heading font-bold mb-2 ${
        recommended ? 'text-white' : 'text-gut-text'
      }`}
    >
      {name}
    </h3>

    <div className="mb-6">
      <span
        className={`text-3xl md:text-4xl font-heading font-bold ${
          recommended ? 'text-white' : 'text-gut-text'
        }`}
      >
        {price}
      </span>
      {period && (
        <span
          className={`text-sm ml-1 ${
            recommended ? 'text-white/70' : 'text-gut-muted'
          }`}
        >
          {period}
        </span>
      )}
    </div>

    <ul className="space-y-3 mb-8">
      {features.map((feature, index) => (
        <li key={index} className="flex items-start gap-3">
          <div
            className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${
              recommended ? 'bg-white/20' : 'bg-gut-accent/10'
            }`}
          >
            <Check
              className={`w-3 h-3 ${
                recommended ? 'text-white' : 'text-gut-accent'
              }`}
            />
          </div>
          <span
            className={`text-sm ${
              recommended ? 'text-white/90' : 'text-gut-muted'
            }`}
          >
            {feature}
          </span>
        </li>
      ))}
    </ul>

    <button
      className={`w-full py-3 rounded-full font-semibold text-sm transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] ${
        recommended
          ? 'bg-white text-gut-accent hover:bg-gray-50'
          : 'bg-gut-accent text-white hover:bg-gut-violet'
      }`}
    >
      {cta}
    </button>
  </div>
);

export const PricingSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const plansRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  const plans = [
    {
      name: 'Starter',
      price: 'Free',
      features: [
        'Free transit-time test',
        'Basic gut score',
        '3 AI chats per week',
      ],
      cta: 'Start Free',
      recommended: false,
    },
    {
      name: 'Complete',
      price: '$12',
      period: '/month',
      features: [
        'Full report + 7-day plan',
        'Unlimited AI chat',
        'Progress tracking + insights',
      ],
      cta: 'Get Complete',
      recommended: true,
    },
  ];

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Card entrance animation
      gsap.fromTo(
        cardRef.current,
        { y: '10vh', opacity: 0 },
        {
          y: 0,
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

      // Title animation
      gsap.fromTo(
        titleRef.current,
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 75%',
            end: 'top 45%',
            scrub: 0.5,
          },
        }
      );

      // Pricing plans stagger animation
      if (plansRef.current) {
        const planCards = plansRef.current.querySelectorAll('.pricing-plan');
        gsap.fromTo(
          planCards,
          { y: 24, scale: 0.98, opacity: 0 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            stagger: 0.1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 70%',
              end: 'top 35%',
              scrub: 0.5,
            },
          }
        );
      }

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
              y: -exitProgress * 6 + 'vh',
              opacity: 1 - exitProgress * 0.75,
            });
          }
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="pricing"
      className="relative min-h-screen flex items-center justify-center py-20"
    >
      {/* Background blobs */}
      <GradientBlob
        variant="lavender"
        className="-right-[8vw] -top-[14vh] w-[40vw] h-[40vw]"
        style={{ opacity: 0.5 }}
        animate={false}
      />
      <GradientBlob
        variant="violet"
        className="-left-[8vw] -bottom-[12vh] w-[36vw] h-[36vw] animation-delay-2000"
        style={{ opacity: 0.45 }}
        animate={false}
      />

      {/* Dotted grid */}
      <div className="absolute inset-0 dotted-grid opacity-20 pointer-events-none" />

      {/* Pricing Card */}
      <div
        ref={cardRef}
        className="relative z-10 w-full max-w-[800px] mx-6 lg:mx-auto card-white p-8 md:p-12"
      >
        {/* Title */}
        <h2
          ref={titleRef}
          className="text-3xl md:text-4xl lg:text-[42px] font-heading font-bold text-gut-text text-center leading-tight mb-10"
        >
          Simple plans.
        </h2>

        {/* Pricing Plans Grid */}
        <div
          ref={plansRef}
          className="grid md:grid-cols-2 gap-6"
        >
          {plans.map((plan, index) => (
            <PricingPlan key={index} {...plan} delay={index * 0.1} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default PricingSection;
