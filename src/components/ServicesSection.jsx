import React, { useEffect, useRef } from 'react';
import { Icon } from '@iconify/react';
import { motion } from 'motion/react';
import MagneticCard from './MagneticCard';
import { SERVICES_LIST } from '../data/markTwelveData';
import { DUR, EASE } from '../lib/motion';
import { gsap } from '../lib/gsap';

export default function ServicesSection({ onOpenSayHello }) {
  const sectionRef = useRef(null);
  const innerRef = useRef(null);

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

  return (
    <section id="craft" ref={sectionRef} className="py-24 px-6 max-w-7xl mx-auto">
      <div ref={innerRef}>
        <div className="max-w-3xl mb-14">
          <motion.span
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5, ease: EASE.out }}
            className="inline-block font-mono-meta text-xs font-bold uppercase tracking-[0.25em] text-accent-text"
          >
            Craft &amp; Capabilities
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: DUR.reveal, ease: EASE.out }}
            className="font-display text-2xl sm:text-4xl text-fg mt-2.5"
          >
            How We Help You Leave Your Mark.
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7, delay: 0.08, ease: EASE.out }}
            className="text-muted mt-3 text-sm sm:text-base font-light leading-relaxed"
          >
            We don&apos;t do pre-packaged boxes. What we build depends entirely on your current goals and where your story needs to go.
          </motion.p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {SERVICES_LIST.map((service, idx) => (
            <motion.div
              key={service.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.7, delay: idx * 0.08, ease: EASE.out }}
            >
              <MagneticCard
                featured={service.featured}
                className={`h-full rounded-3xl p-7 border transition-colors duration-300 ${
                  service.featured
                    ? 'bg-surface border-accent/55 shadow-lg'
                    : 'bg-surface border-fg/[0.12] hover:border-accent/45'
                }`}
              >
                <div>
                  <span className="font-mono-meta text-[11px] font-bold uppercase tracking-[0.2em] text-accent-text">
                    {service.tag}
                  </span>
                  <h3 className="font-display text-xl text-fg mt-2 mb-2">
                    {service.title}
                  </h3>
                  <p className="text-xs font-medium text-fg/85 mb-3">
                    {service.subtitle}
                  </p>
                  <p className="text-xs text-muted leading-relaxed mb-6">
                    {service.description}
                  </p>

                  <ul className="space-y-2.5 mb-7 border-t border-fg/[0.12] pt-5">
                    {service.deliverables.map((item) => (
                      <li key={item} className="flex items-center gap-2 text-xs text-fg/80">
                        <Icon icon="solar:check-circle-linear" className="w-4 h-4 text-accent shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={onOpenSayHello}
                  className={`w-full py-3 rounded-xl font-semibold text-xs uppercase tracking-[0.16em] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    service.featured
                      ? 'bg-accent text-on-accent hover:bg-accent/90'
                      : 'bg-surface-muted hover:bg-accent text-fg hover:text-on-accent border border-fg/[0.12]'
                  }`}
                >
                  Build This Mark
                </button>
              </MagneticCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
