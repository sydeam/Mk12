import React, { useEffect, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import { motion } from 'motion/react';
import FlipCard from './reactbits/FlipCard';
import SpecularButton from './reactbits/SpecularButton';
import { PROCESS_STEPS } from '../data/markTwelveData';
import { DUR, EASE } from '../lib/motion';
import { gsap } from '../lib/gsap';
import WavingHand from './WavingHand';

export default function ProcessSection({ onOpenSayHello }) {
  const sectionRef = useRef(null);
  const innerRef = useRef(null);
  const [isLight, setIsLight] = useState(() =>
    typeof document !== 'undefined'
      ? document.documentElement.getAttribute('data-theme') === 'light'
      : false
  );

  useEffect(() => {
    const update = () => {
      setIsLight(document.documentElement.getAttribute('data-theme') === 'light');
    };
    update();
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const inner = innerRef.current;
    if (!section || !inner) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        inner,
        { opacity: 1, y: 0 },
        {
          opacity: 0.6,
          y: -24,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'bottom 80%',
            end: 'bottom 15%',
            scrub: true,
            invalidateOnRefresh: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const surfaceColor = isLight ? 'rgb(241, 240, 237)' : 'rgb(23, 23, 23)';
  const fgColor = isLight ? '#000000' : '#ffffff';

  return (
    <section id="process" ref={sectionRef} className="py-24 px-6 max-w-6xl mx-auto">
      <div ref={innerRef}>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div className="max-w-2xl">
            <motion.span
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5, ease: EASE.out }}
              className="inline-block font-mono-meta text-xs font-bold uppercase tracking-[0.25em] text-accent-text"
            >
              Our Rhythm
            </motion.span>
            <motion.h2
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: DUR.reveal, ease: EASE.out }}
              className="font-display text-2xl sm:text-4xl text-fg mt-2.5"
            >
              How It Looks When We Work Together.
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.7, delay: 0.08, ease: EASE.out }}
              className="text-muted mt-2.5 text-sm sm:text-base font-light leading-relaxed"
            >
              Every service has a different approach, but we never execute blindly — we keep everything aligned and build together.
            </motion.p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7, delay: 0.12, ease: EASE.out }}
            className="shrink-0"
          >
            <SpecularButton
              size="md"
              radius={16}
              tint={surfaceColor}
              tintOpacity={0.85}
              textColor={fgColor}
              lineColor="rgb(var(--c-accent))"
              baseColor={isLight ? '#a3a3a3' : '#525252'}
              intensity={1}
              idleIntensity={0.35}
              shineSize={10}
              shineFade={34}
              thickness={1.2}
              glow={1}
              followMouse
              proximity={250}
              onClick={onOpenSayHello}
              className="font-nav text-sm font-bold tracking-wide"
            >
              <span>Say Hello!</span>
              <WavingHand />
              <Icon icon="solar:arrow-right-linear" className="w-4 h-4 text-accent" />
            </SpecularButton>
            <p className="text-[11px] text-muted mt-1.5 text-center font-mono-meta">
              (Or &ldquo;hai.&rdquo; We speak both.)
            </p>
          </motion.div>
        </div>

        <div className="grid sm:grid-cols-2 gap-6">
          {PROCESS_STEPS.map((step, i) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.7, delay: i * 0.08, ease: EASE.out }}
            >
              <FlipCard
                width="100%"
                height={235}
                axis="y"
                flipOnClick
                draggable
                dragDistance={0}
                tilt
                tiltMax={12}
                glare
                glareOpacity={0.22}
                hoverScale={1.03}
                perspective={1100}
                stiffness={170}
                damping={20}
                radius={22}
                shadow
                shadowColor="#000000"
                shadowOpacity={0.45}
                background={surfaceColor}
                color={fgColor}
                ariaLabel={`${step.num} ${step.title} — click or press Enter to flip`}
                className="border border-fg/[0.12]"
                front={
                  <div className="h-full p-7 sm:p-8 flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <span className="font-display text-3xl text-accent">{step.num}</span>
                      <span className="font-mono-meta text-[10px] uppercase tracking-[0.2em] text-muted">
                        click for flip
                      </span>
                    </div>
                    <div>
                      <h3 className="font-display text-xl sm:text-2xl text-fg mb-2">
                        {step.title}
                      </h3>
                      <p className="text-sm text-muted leading-relaxed line-clamp-2">
                        {step.body}
                      </p>
                    </div>
                  </div>
                }
                back={
                  <div className="h-full p-7 sm:p-8 flex flex-col justify-between bg-surface-muted">
                    <div className="flex items-center justify-between">
                      <span className="font-mono-meta text-xs font-bold uppercase tracking-[0.2em] text-accent-text">
                        Phase {step.num}
                      </span>
                      <span className="w-8 h-px bg-fg/20" aria-hidden="true" />
                    </div>
                    <p className="text-sm text-fg/90 leading-relaxed">
                      {step.body}
                    </p>
                    <div className="flex items-center justify-between pt-2 border-t border-fg/[0.12]">
                      <span className="font-mono-meta text-[11px] text-muted">{step.title}</span>
                      <span className="font-mono-meta text-[11px] text-accent-text uppercase tracking-wider">
                        Aligned &amp; Built Together
                      </span>
                    </div>
                  </div>
                }
              />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
