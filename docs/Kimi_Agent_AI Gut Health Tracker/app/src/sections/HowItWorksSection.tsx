import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Cookie, FileText, MessageSquare, TrendingUp } from 'lucide-react';
import { GradientBlob } from '../components/GradientBlob';

gsap.registerPlugin(ScrollTrigger);

interface StepCardProps {
  number: string;
  title: string;
  description: string;
  icon: React.ElementType;
  delay: number;
}

const StepCard: React.FC<StepCardProps> = ({ number, title, description, icon: Icon }) => (
  <div className="step-card card-white-hover p-6 md:p-8 text-center">
    <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-gut-accent/10 flex items-center justify-center">
      <Icon className="w-7 h-7 text-gut-accent" />
    </div>
    <div className="w-8 h-8 mx-auto mb-3 rounded-full bg-gut-accent text-white flex items-center justify-center text-sm font-bold">
      {number}
    </div>
    <h3 className="text-lg font-heading font-bold text-gut-text mb-2">{title}</h3>
    <p className="text-sm text-gut-muted leading-relaxed">{description}</p>
  </div>
);

export const HowItWorksSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const stepsRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  const steps = [
    {
      number: '1',
      title: 'Take the test',
      description: 'Eat the blue muffin. Time your transit.',
      icon: Cookie,
    },
    {
      number: '2',
      title: 'Get your report',
      description: 'Scores, zones, and a 7-day plan.',
      icon: FileText,
    },
    {
      number: '3',
      title: 'Chat with AI',
      description: 'Ask about foods, symptoms, and habits.',
      icon: MessageSquare,
    },
    {
      number: '4',
      title: 'Improve over time',
      description: 'Log updates and watch trends.',
      icon: TrendingUp,
    },
  ];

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

      // Step cards stagger animation
      if (stepsRef.current) {
        const stepCards = stepsRef.current.querySelectorAll('.step-card');
        gsap.fromTo(
          stepCards,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            stagger: 0.08,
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
              y: -exitProgress * 8 + 'vh',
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
      id="how-it-works"
      className="relative min-h-screen flex items-center justify-center py-20"
    >
      {/* Background blobs */}
      <GradientBlob
        variant="lavender"
        className="-right-[8vw] -top-[12vh] w-[36vw] h-[36vw]"
        style={{ opacity: 0.5 }}
        animate={false}
      />
      <GradientBlob
        variant="violet"
        className="-left-[6vw] -bottom-[14vh] w-[40vw] h-[40vw] animation-delay-2000"
        style={{ opacity: 0.45 }}
        animate={false}
      />

      {/* Dotted grid */}
      <div className="absolute inset-0 dotted-grid opacity-20 pointer-events-none" />

      {/* Steps Card */}
      <div
        ref={cardRef}
        className="relative z-10 w-full max-w-[980px] mx-6 lg:mx-auto card-white p-8 md:p-12"
      >
        {/* Title */}
        <h2
          ref={titleRef}
          className="text-3xl md:text-4xl lg:text-[42px] font-heading font-bold text-gut-text text-center leading-tight mb-10"
        >
          Four steps to clarity.
        </h2>

        {/* Steps Grid */}
        <div
          ref={stepsRef}
          className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6"
        >
          {steps.map((step, index) => (
            <StepCard key={index} {...step} delay={index * 0.08} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;
