import React, { useEffect, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import { motion } from 'motion/react';
import { SELECTED_CASES } from '../data/markTwelveData';
import { DUR, EASE } from '../lib/motion';
import { gsap } from '../lib/gsap';

export default function CasesSection({ onOpenSayHello }) {
  const [openIndex, setOpenIndex] = useState(0);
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
    <section id="cases" ref={sectionRef} className="py-24 px-6 max-w-6xl mx-auto">
      <div ref={innerRef}>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <motion.span
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5, ease: EASE.out }}
              className="inline-block font-mono-meta text-xs font-bold uppercase tracking-[0.25em] text-accent-text"
            >
              Selected Cases
            </motion.span>
            <motion.h2
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: DUR.reveal, ease: EASE.out }}
              className="font-display text-2xl sm:text-4xl text-fg mt-2.5"
            >
              Brands We&apos;ve Moved.
            </motion.h2>
          </div>

          <motion.a
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, delay: 0.1, ease: EASE.out }}
            href="#mark-made"
            className="inline-flex items-center gap-2 font-mono-meta text-xs font-bold uppercase tracking-[0.2em] text-accent-text hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
          >
            <span>View Portfolio Reels</span>
            <Icon icon="solar:arrow-right-up-linear" className="w-4 h-4" />
          </motion.a>
        </div>

        <div className="border-t border-fg/[0.12]">
          {SELECTED_CASES.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <motion.div
                key={item.client}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.6, delay: idx * 0.08, ease: EASE.out }}
                className="border-b border-fg/[0.12] transition-colors duration-300 hover:bg-fg/[0.02]"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="w-full py-7 px-2 grid grid-cols-1 md:grid-cols-12 gap-4 items-center text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-lg"
                >
                  <div className="md:col-span-5">
                    <h3 className="font-display text-lg sm:text-xl text-fg">
                      {item.client}
                    </h3>
                  </div>

                  <div className="md:col-span-4">
                    <span className="block font-mono-meta text-[11px] uppercase tracking-wider text-muted">
                      What we do
                    </span>
                    <span className="text-sm font-medium text-fg/85">
                      {item.scope}
                    </span>
                  </div>

                  <div className="md:col-span-2">
                    <span className="block font-mono-meta text-[11px] uppercase tracking-wider text-muted">
                      Category
                    </span>
                    <span className="text-sm text-muted">
                      {item.category}
                    </span>
                  </div>

                  <div className="md:col-span-1 flex md:justify-end">
                    <span
                      className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all duration-300 ${
                        isOpen
                          ? 'border-accent bg-accent text-on-accent rotate-180'
                          : 'border-fg/20 text-fg/80'
                      }`}
                    >
                      <Icon icon="solar:alt-arrow-down-linear" className="w-4 h-4" />
                    </span>
                  </div>
                </button>

                {isOpen && (
                  <div className="px-2 pb-7 grid md:grid-cols-12 gap-4 items-center">
                    <div className="md:col-span-9 text-sm text-muted leading-relaxed">
                      {item.summary}
                    </div>
                    <div className="md:col-span-3 flex md:justify-end">
                      <button
                        type="button"
                        onClick={onOpenSayHello}
                        className="font-mono-meta text-xs font-bold uppercase tracking-[0.18em] text-accent-text hover:underline inline-flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
                      >
                        <span>Start a similar project</span>
                        <Icon icon="solar:arrow-right-linear" className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
