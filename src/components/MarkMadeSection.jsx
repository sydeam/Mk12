import React, { useEffect, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import { motion } from 'motion/react';
import FloatingGallery from './FloatingGallery';
import TargetCursor from './reactbits/TargetCursor';
import { PORTFOLIO_MEDIA } from '../data/markTwelveData';
import { DUR, EASE } from '../lib/motion';
import { gsap } from '../lib/gsap';

/**
 * MarkMadeSection — Post-Hero "MARK MADE" Portfolio Showcase.
 * Scopes TargetCursor strictly to this section while pointer is inside.
 */
export default function MarkMadeSection() {
  const sectionRef = useRef(null);
  const innerRef = useRef(null);
  const [cursorMounted, setCursorMounted] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    const inner = innerRef.current;
    if (!section || !inner) return;

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

    const onEnter = () => {
      if (finePointer.matches && !reduced.matches) {
        setCursorMounted(true);
      }
    };
    const onLeave = () => {
      setCursorMounted(false);
    };

    section.addEventListener('pointerenter', onEnter);
    section.addEventListener('pointerleave', onLeave);

    if (reduced.matches) {
      return () => {
        section.removeEventListener('pointerenter', onEnter);
        section.removeEventListener('pointerleave', onLeave);
      };
    }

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

    return () => {
      section.removeEventListener('pointerenter', onEnter);
      section.removeEventListener('pointerleave', onLeave);
      ctx.revert();
    };
  }, []);

  return (
    <section
      id="mark-made"
      ref={sectionRef}
      className="relative py-8 md:py-12 px-4 sm:px-6 max-w-7xl mx-auto"
    >
      {cursorMounted && (
        <TargetCursor
          container={sectionRef}
          spinDuration={2}
          hoverDuration={0.2}
          size={36}
          cornerSize={12}
          thickness={3}
          padding={6}
          dotSize={4}
          cursorColor="rgb(var(--c-fg))"
          cursorColorOnTarget="rgb(var(--c-accent))"
          blendMode="difference"
          parallaxOn
          matchRadius
          showLabel
          clickEffect
          hideDefaultCursor
        />
      )}

      <div ref={innerRef}>
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 md:mb-8">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5, ease: EASE.out }}
              className="inline-flex items-center gap-2.5 mb-3"
            >
              <span className="w-2 h-2 rounded-full bg-accent" aria-hidden="true" />
              <span className="font-mono-meta text-xs font-bold uppercase tracking-[0.26em] text-accent-text">
                Portfolio
              </span>
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: DUR.reveal, ease: EASE.out }}
              className="font-display text-3xl sm:text-4xl md:text-5xl text-fg"
            >
              MARK MADE
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.7, delay: 0.08, ease: EASE.out }}
              className="text-sm sm:text-base text-muted mt-2.5 font-light"
            >
              Take a look at what we&apos;ve been creating.
            </motion.p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, delay: 0.12, ease: EASE.out }}
            className="flex items-center gap-3 text-xs text-muted font-mono-meta"
          >
            <Icon icon="solar:gallery-wide-linear" className="w-4 h-4 text-accent" />
            <span>Click any frame to focus • Modular photo &amp; video canvas</span>
          </motion.div>
        </div>

        {/* Modular FloatingGallery Media Container */}
        <motion.div
          initial={{ clipPath: 'inset(100% 0 0 0)', opacity: 0.4 }}
          whileInView={{ clipPath: 'inset(0% 0 0 0)', opacity: 1 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: DUR.reveal, ease: EASE.out }}
          className="relative rounded-3xl border border-fg/[0.12] bg-surface overflow-hidden shadow-2xl"
        >
          {/* Top Container Bar */}
          <div className="flex items-center justify-between px-5 sm:px-7 py-3.5 border-b border-fg/[0.12] bg-surface-muted">
            <div className="flex items-center gap-2 font-mono-meta text-xs font-bold uppercase tracking-[0.2em] text-fg/85">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-accent" />
              <span>Portfolio Showcase</span>
            </div>
            <span className="text-[11px] font-mono-meta text-muted">
              {PORTFOLIO_MEDIA.length} Modular Slots · Image / Video Ready
            </span>
          </div>

          {/* Floating Physics Canvas */}
          <div className="relative w-full h-[360px] sm:h-[440px] md:h-[500px]">
            <FloatingGallery
              items={PORTFOLIO_MEDIA}
              background="transparent"
              cardWidth={220}
              cardHeight={280}
              rounded={16}
              speed={46}
              fade={16}
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
