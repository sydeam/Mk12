import React, { useEffect, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import { motion } from 'motion/react';
import TargetCursor from './reactbits/TargetCursor';
import { PORTFOLIO_MEDIA } from '../data/markTwelveData';
import { DUR, EASE } from '../lib/motion';
import { gsap, ScrollTrigger } from '../lib/gsap';

/** ─────────────────────────────────────────────────
 *  Placeholder card shown while real media isn't set.
 *  Pure inline SVG → no image request, renders instantly.
 * ───────────────────────────────────────────────── */
function PlaceholderCard({ index, title, tag }) {
  const num = String(index + 1).padStart(2, '0');
  return (
    <div
      className="relative w-full h-full flex flex-col items-center justify-center
                 bg-surface-muted select-none overflow-hidden"
    >
      {/* dashed border inset */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
      >
        <rect
          x="8" y="8"
          width="calc(100% - 16px)" height="calc(100% - 16px)"
          rx="10"
          fill="none"
          stroke="rgba(255,255,255,0.10)"
          strokeWidth="1.5"
          strokeDasharray="8 8"
        />
      </svg>

      {/* play icon */}
      <div className="relative z-10 w-14 h-14 rounded-full border border-accent/40
                      bg-accent/10 flex items-center justify-center mb-3 shrink-0">
        <Icon icon="solar:play-bold" className="w-7 h-7 text-accent translate-x-0.5" />
      </div>

      {/* slot number */}
      <span
        className="relative z-10 font-display text-5xl font-black
                   text-fg/[0.07] leading-none select-none absolute
                   bottom-3 right-4 pointer-events-none"
      >
        {num}
      </span>

      {/* title + tag */}
      <div className="relative z-10 text-center px-4">
        <p className="font-display text-sm font-bold text-fg leading-snug line-clamp-2">
          {title || `Media Slot ${num}`}
        </p>
        {tag && (
          <p className="font-mono-meta text-[10px] font-bold uppercase tracking-[0.18em]
                        text-accent-text mt-1 line-clamp-1">
            {tag}
          </p>
        )}
      </div>

      {/* play / view badge */}
      <span
        className="absolute top-3 right-3 z-10 inline-flex items-center gap-1
                   px-2 py-0.5 rounded-full border border-accent/30 bg-accent/[0.08]
                   font-mono-meta text-[9px] font-bold uppercase tracking-[0.14em] text-accent"
      >
        <Icon icon="solar:play-circle-linear" className="w-3 h-3" />
        Play
      </span>
    </div>
  );
}

/** ─────────────────────────────────────────────────
 *  Static responsive video card grid.
 *  GSAP ScrollTrigger drives staggered entrance;
 *  Motion handles hover scale.
 * ───────────────────────────────────────────────── */
function VideoCardGrid({ items }) {
  const gridRef = useRef(null);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cards = Array.from(grid.querySelectorAll('[data-video-card]'));
    if (!cards.length) return;

    if (reduced) {
      gsap.set(cards, { opacity: 1, y: 0 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        cards,
        { opacity: 0, y: 28 },
        {
          opacity: 1,
          y: 0,
          duration: 0.68,
          stagger: 0.09,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: grid,
            start: 'top 84%',
            once: true,
            invalidateOnRefresh: true,
          },
          onComplete: () => ScrollTrigger.refresh(),
        }
      );
    }, gridRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={gridRef}
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5 w-full"
    >
      {items.map((item, i) => {
        const hasVideo = Boolean(item.videoSrc);
        const hasImage = Boolean(item.src);

        return (
          <motion.div
            key={item.id || i}
            data-video-card={i}
            whileHover={{ scale: 1.028, y: -4 }}
            transition={{ duration: 0.28, ease: [0.25, 0.1, 0.25, 1] }}
            className="cursor-target relative rounded-2xl border border-fg/[0.11]
                       bg-surface overflow-hidden shadow-lg group aspect-[4/3]"
            data-cursor-label="Play"
          >
            {/* Media */}
            {hasVideo ? (
              <video
                src={item.videoSrc}
                poster={item.poster || undefined}
                autoPlay
                muted
                loop
                playsInline
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : hasImage ? (
              <img
                src={item.src}
                alt={item.title || ''}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : (
              <PlaceholderCard index={i} title={item.title} tag={item.tag} />
            )}

            {/* Caption overlay */}
            <div
              className="absolute inset-x-0 bottom-0 p-4 pt-10
                         bg-gradient-to-t from-main/95 via-main/55 to-transparent
                         opacity-0 group-hover:opacity-100 transition-opacity duration-250
                         pointer-events-none"
            >
              {item.tag && (
                <p className="font-mono-meta text-[10px] font-bold uppercase
                              tracking-[0.18em] text-accent mb-0.5">
                  {item.tag}
                </p>
              )}
              {item.title && (
                <p className="text-sm font-bold text-fg truncate">{item.title}</p>
              )}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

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
            <span>Hover to preview · Click to play</span>
          </motion.div>
        </div>

        {/* Container chrome */}
        <div
          className="relative rounded-3xl border border-fg/[0.12] bg-surface
                     shadow-2xl overflow-hidden"
        >
          {/* Top bar */}
          <div
            className="flex items-center justify-between px-5 sm:px-7 py-3.5
                       border-b border-fg/[0.12] bg-surface-muted"
          >
            <div
              className="flex items-center gap-2 font-mono-meta text-xs
                         font-bold uppercase tracking-[0.2em] text-fg/85"
            >
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-accent" />
              <span>Portfolio Showcase</span>
            </div>
            <span className="text-[11px] font-mono-meta text-muted">
              {PORTFOLIO_MEDIA.length} Modular Slots · Image / Video Ready
            </span>
          </div>

          {/* Card grid */}
          <div className="p-4 sm:p-6">
            <VideoCardGrid items={PORTFOLIO_MEDIA} />
          </div>
        </div>
      </div>
    </section>
  );
}
