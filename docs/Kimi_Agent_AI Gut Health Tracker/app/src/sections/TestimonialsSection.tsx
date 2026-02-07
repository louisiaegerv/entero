import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Quote } from 'lucide-react';
import { GradientBlob } from '../components/GradientBlob';

gsap.registerPlugin(ScrollTrigger);

interface TestimonialCardProps {
  quote: string;
  name: string;
  age: number;
  delay: number;
}

const TestimonialCard: React.FC<TestimonialCardProps> = ({ quote, name, age }) => (
  <div className="testimonial-card card-white-hover p-6 md:p-8">
    <Quote className="w-8 h-8 text-gut-accent/40 mb-4" />
    <p className="text-gut-text text-base md:text-lg leading-relaxed mb-6">
      "{quote}"
    </p>
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 rounded-full bg-gut-accent/10 flex items-center justify-center">
        <span className="text-gut-accent font-semibold text-sm">
          {name.charAt(0)}
        </span>
      </div>
      <div>
        <p className="font-semibold text-gut-text text-sm">{name}</p>
        <p className="text-gut-muted text-xs">{age} years old</p>
      </div>
    </div>
  </div>
);

export const TestimonialsSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const testimonialsRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  const testimonials = [
    {
      quote: "I finally understood why I felt bloated after 'healthy' meals.",
      name: 'Aria',
      age: 29,
    },
    {
      quote: 'The chat feels like a nutritionist in my pocket.',
      name: 'Sam',
      age: 34,
    },
    {
      quote: 'My skin improved after 3 weeks of following the plan.',
      name: 'Priya',
      age: 27,
    },
  ];

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Card entrance animation
      gsap.fromTo(
        cardRef.current,
        { x: '12vw', rotation: 1, opacity: 0 },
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

      // Testimonial cards stagger animation
      if (testimonialsRef.current) {
        const cards = testimonialsRef.current.querySelectorAll('.testimonial-card');
        gsap.fromTo(
          cards,
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            stagger: 0.09,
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
              x: -exitProgress * 10 + 'vw',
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
      className="relative min-h-screen flex items-center justify-center py-20"
    >
      {/* Background blobs */}
      <GradientBlob
        variant="pink"
        className="-left-[10vw] -top-[10vh] w-[38vw] h-[38vw]"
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

      {/* Testimonials Card */}
      <div
        ref={cardRef}
        className="relative z-10 w-full max-w-[980px] mx-6 lg:mx-auto card-white p-8 md:p-12"
      >
        {/* Title */}
        <h2
          ref={titleRef}
          className="text-3xl md:text-4xl lg:text-[42px] font-heading font-bold text-gut-text text-center leading-tight mb-10"
        >
          What users say.
        </h2>

        {/* Testimonials Grid */}
        <div
          ref={testimonialsRef}
          className="grid md:grid-cols-3 gap-4 md:gap-6"
        >
          {testimonials.map((testimonial, index) => (
            <TestimonialCard key={index} {...testimonial} delay={index * 0.09} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
