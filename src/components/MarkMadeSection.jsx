import React, { useEffect, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import { motion } from 'motion/react';
import TargetCursor from './reactbits/TargetCursor';
import FloatingGallery from './FloatingGallery';
import { PORTFOLIO_MEDIA } from '../data/markTwelveData';
import { DUR, EASE } from '../lib/motion';
import { gsap } from '../lib/gsap';

/** ─────────────────────────────────────────────────
 *  MarkMadeSection
 * ───────────────────────────────────────────────── */
export default function MarkMadeSection() {
  const sectionRef = useRef(null);
  const innerRef = useRef(null);
  const [cursorMounted, setCursorMounted] = useState(false);

  /* ── theme detection for TargetCursor ── */
  const [isLight, setIsLight] = useState(
    () => document.documentElement.getAttribute('data-theme') === 'light'
  );
  useEffect(() => {
    const obs = new MutationObserver(() =>
      setIsLight(document.documentElement.getAttribute('data-theme') === 'light')
    );
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    return () => obs.disconnect();
  }, []);

  /* ── cursor mount on pointer enter (fine pointer only) ── */
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

    const onEnter = () => {
      if (finePointer.matches && !reduced.matches) setCursorMounted(true);
    };
    const onLeave = () => setCursorMounted(false);

    section.addEventListener('pointerenter', onEnter);
    section.addEventListener('pointerleave', onLeave);
    return () => {
      section.removeEventListener('pointerenter', onEnter);
      section.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  /* ── section exit fade (scrub) ── */
  useEffect(() => {
    const section = sectionRef.current;
    const inner = innerRef.current;
    if (!section || !inner) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        inner,
        { opacity: 1, y: 0 },
        {
          opacity: 0.6,
          y: -20,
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
    <section
      id="mark-made"
      ref={sectionRef}
      className="relative min-h-[100svh] flex flex-col justify-center py-6 md:py-8 px-4 sm:px-6 max-w-7xl mx-auto"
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
          cursorColor={isLight ? '#000000' : '#ffffff'}
          cursorColorOnTarget={isLight ? '#000000' : '#ffffff'}
          blendMode="normal"
          parallaxOn
          matchRadius
          showLabel
          clickEffect
          hideDefaultCursor
        />
      )}

      <div ref={innerRef} className="flex flex-col w-full">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-4 md:mb-5">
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
            <span>Hover to preview · Click to view</span>
          </motion.div>
        </div>

        {/* Borderless FloatingGallery directly on transparent/pure-black background */}
        <div className="w-full h-[64svh] min-h-[420px] max-h-[680px] bg-transparent">
          <FloatingGallery items={PORTFOLIO_MEDIA} background="transparent" />
        </div>
      </div>
    </section>
  );
}
