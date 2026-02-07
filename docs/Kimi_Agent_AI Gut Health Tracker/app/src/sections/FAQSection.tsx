import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChevronDown } from 'lucide-react';
import { GradientBlob } from '../components/GradientBlob';

gsap.registerPlugin(ScrollTrigger);

interface FAQItemProps {
  question: string;
  answer: string;
  isOpen: boolean;
  onClick: () => void;
}

const FAQItem: React.FC<FAQItemProps> = ({ question, answer, isOpen, onClick }) => (
  <div className="faq-item border-b border-black/[0.06] last:border-b-0">
    <button
      onClick={onClick}
      className="w-full py-5 flex items-center justify-between text-left transition-colors hover:text-gut-accent"
    >
      <span className="font-semibold text-gut-text pr-4">{question}</span>
      <ChevronDown
        className={`w-5 h-5 text-gut-muted flex-shrink-0 transition-transform duration-300 ${
          isOpen ? 'rotate-180' : ''
        }`}
      />
    </button>
    <div
      className={`overflow-hidden transition-all duration-300 ${
        isOpen ? 'max-h-48 pb-5' : 'max-h-0'
      }`}
    >
      <p className="text-gut-muted text-sm leading-relaxed">{answer}</p>
    </div>
  </div>
);

export const FAQSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const faqRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [openIndex, setOpenIndex] = React.useState<number | null>(0);

  const faqs = [
    {
      question: 'What is the transit-time test?',
      answer:
        'The transit-time test measures how long food takes to travel through your digestive system. You eat a blue-colored muffin and time how long it takes to see blue in your stool. This gives insights into your gut motility and microbiome health.',
    },
    {
      question: 'Is the test safe?',
      answer:
        'Yes! The test uses food-grade blue dye that is completely safe to consume. It is the same method used in clinical research studies. However, if you have any pre-existing GI conditions, consult your healthcare provider first.',
    },
    {
      question: 'How accurate is the AI coach?',
      answer:
        'Our AI is trained on peer-reviewed research and continuously learns from your personal data. It provides evidence-based guidance tailored to your specific gut profile, but it is not a replacement for medical advice.',
    },
    {
      question: 'Can I cancel my subscription anytime?',
      answer:
        'Absolutely. You can cancel your Complete plan at any time with no penalties. Your data remains accessible, and you can always downgrade to the free Starter plan.',
    },
    {
      question: 'What happens to my data?',
      answer:
        'Your health data is encrypted and stored securely. We never sell your data to third parties. You can request a full export or deletion of your data at any time.',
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

      // FAQ items stagger animation
      if (faqRef.current) {
        const items = faqRef.current.querySelectorAll('.faq-item');
        gsap.fromTo(
          items,
          { y: 16, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            stagger: 0.06,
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
      id="faq"
      className="relative min-h-screen flex items-center justify-center py-20"
    >
      {/* Background blobs */}
      <GradientBlob
        variant="pink"
        className="-left-[8vw] -top-[12vh] w-[36vw] h-[36vw]"
        style={{ opacity: 0.45 }}
        animate={false}
      />
      <GradientBlob
        variant="lavender"
        className="-right-[8vw] -bottom-[14vh] w-[40vw] h-[40vw] animation-delay-2000"
        style={{ opacity: 0.4 }}
        animate={false}
      />

      {/* Dotted grid */}
      <div className="absolute inset-0 dotted-grid opacity-20 pointer-events-none" />

      {/* FAQ Card */}
      <div
        ref={cardRef}
        className="relative z-10 w-full max-w-[800px] mx-6 lg:mx-auto card-white p-8 md:p-12"
      >
        {/* Title */}
        <h2
          ref={titleRef}
          className="text-3xl md:text-4xl lg:text-[42px] font-heading font-bold text-gut-text text-center leading-tight mb-10"
        >
          Frequently asked questions.
        </h2>

        {/* FAQ Items */}
        <div ref={faqRef}>
          {faqs.map((faq, index) => (
            <FAQItem
              key={index}
              question={faq.question}
              answer={faq.answer}
              isOpen={openIndex === index}
              onClick={() => setOpenIndex(openIndex === index ? null : index)}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default FAQSection;
