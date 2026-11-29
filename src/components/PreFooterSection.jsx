import React, { useEffect, useRef } from 'react';
import { Icon } from '@iconify/react';
import { motion } from 'motion/react';
import { gsap, ScrollTrigger } from '../lib/gsap';
import { MARK_CHARS, MARK_TRANSITION_CONSTANTS } from '../lib/markTransition';
import { DUR, EASE } from '../lib/motion';

/**
 * PreFooterSection — Pre-Footer Vertical-to-Horizontal Letter Transition & Founder Split.
 *
 * Section 8 deterministic fixes:
 * - Scrub-driven gsap.fromTo only (scrub: true, invalidateOnRefresh: true).
 * - Explicit end values (x: 0, y: 0, scale: 1, scaleX: 1, opacity: 1) so letters anchor
 *   in static flow after the forward pass and reverse cleanly back to the left rail.
 * - Archivo Black bold row sized via ResizeObserver measurement so all 11 characters fit
 *   on a single line at 360, 390, 768, 1024, 1440, and 1920 with zero horizontal overflow.
 */
export default function PreFooterSection({ onOpenSayHello }) {
  const sectionRef = useRef(null);
  const preFooterMarkRef = useRef(null);
  const headingRef = useRef(null);
  const charsRef = useRef([]);
  const underlinePathRef = useRef(null);

  useEffect(() => {
    const markBlock = preFooterMarkRef.current;
    const heading = headingRef.current;
    if (!markBlock || !heading) return;

    const fitHeading = () => {
      const available = markBlock.clientWidth;
      if (!available) return;
      // Archivo Black uppercase averages ~0.78em per glyph at -0.04em tracking
      const initialPx = Math.min(82, Math.max(18, Math.floor((available * 0.94) / 9.4)));
      heading.style.fontSize = `${initialPx}px`;

      const sw = heading.scrollWidth;
      if (sw > available && sw > 0) {
        const fitted = Math.max(14, Math.floor(initialPx * (available / sw) * 0.98));
        heading.style.fontSize = `${fitted}px`;
      }
    };

    fitHeading();
    const ro = new ResizeObserver(() => {
      fitHeading();
      ScrollTrigger.refresh();
    });
    ro.observe(markBlock);
    document.fonts?.ready?.then(fitHeading);

    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const markBlock = preFooterMarkRef.current;
    const heading = headingRef.current;
    const underlinePath = underlinePathRef.current;
    if (!section || !markBlock || !heading) return;

    const targetEls = charsRef.current.filter(Boolean);
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let underlineLen = 420;
    if (underlinePath) {
      underlineLen = underlinePath.getTotalLength() || 420;
      underlinePath.style.strokeDasharray = `${underlineLen}`;
    }

    if (prefersReducedMotion) {
      gsap.set(targetEls, { x: 0, y: 0, scale: 1, scaleX: 1, opacity: 1 });
      if (underlinePath) underlinePath.style.strokeDashoffset = '0';
      return;
    }

    let ctx = null;
    let cancelled = false;

    const setup = async () => {
      try {
        if (document.fonts?.ready) {
          await document.fonts.ready;
        }
      } catch {
        // proceed
      }
      if (cancelled) return;

      ctx = gsap.context(() => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: markBlock,
            start: MARK_TRANSITION_CONSTANTS.handoffStart,
            end: MARK_TRANSITION_CONSTANTS.handoffEnd,
            scrub: true,
            invalidateOnRefresh: true,
          },
        });

        const getRailChars = () =>
          Array.from(document.querySelectorAll('[data-mark-rail-char]'));

        tl.fromTo(
          targetEls,
          {
            x: (i, el) => {
              const railEl = getRailChars()[i];
              if (!railEl) return 0;
              const r = railEl.getBoundingClientRect();
              const t = el.getBoundingClientRect();
              return r.left + r.width * 0.5 - (t.left + t.width * 0.5);
            },
            y: (i, el) => {
              const railEl = getRailChars()[i];
              if (!railEl) return 0;
              const r = railEl.getBoundingClientRect();
              const t = el.getBoundingClientRect();
              const blockRect = markBlock.getBoundingClientRect();
              const startBlockTop = window.innerHeight * 0.82;
              const tTopAtStart = t.top + (startBlockTop - blockRect.top);
              return r.top + r.height * 0.5 - (tTopAtStart + t.height * 0.5);
            },
            scale: (i) => {
              const railEl = getRailChars()[i];
              const hSize = parseFloat(getComputedStyle(heading).fontSize) || 64;
              const rSize = railEl ? parseFloat(getComputedStyle(railEl).fontSize) || 14 : 14;
              return rSize / Math.max(hSize, 1);
            },
            scaleX: 0.72,
            opacity: 0.25,
          },
          {
            x: 0,
            y: 0,
            scale: 1,
            scaleX: 1,
            opacity: 1,
            duration: MARK_TRANSITION_CONSTANTS.morphCharDurationSec,
            stagger: MARK_TRANSITION_CONSTANTS.morphStaggerSec,
            ease: MARK_TRANSITION_CONSTANTS.morphEase,
          },
          0
        );

        if (underlinePath) {
          tl.fromTo(
            underlinePath,
            { strokeDashoffset: underlineLen },
            { strokeDashoffset: 0, duration: 0.35, ease: 'mtOut' },
            0.55
          );
        }
      }, sectionRef);

      ScrollTrigger.refresh();
    };

    setup();

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, []);

  let spanIndex = 0;

  return (
    <section
      id="story"
      ref={sectionRef}
      className="relative py-8 sm:py-10 px-6 max-w-6xl mx-auto min-h-[calc(100vh-5.5rem)] flex flex-col justify-center"
    >
      {/* Pre-Footer Vertical-to-Horizontal Expansion */}
      <div
        id="pre-footer-mark"
        ref={preFooterMarkRef}
        className="border-t border-b border-fg/[0.12] py-3.5 sm:py-5 mb-5 sm:mb-7 relative z-10"
      >
        <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.24em] text-accent-text font-mono-meta mb-2">
          <span>The Geometry of Completeness</span>
          <span>12 · Unbroken Loop</span>
        </div>

        <h2
          ref={headingRef}
          className="font-display text-fg whitespace-nowrap select-none flex items-center justify-between w-full"
        >
          <span className="sr-only">MARK TWELVE</span>
          {MARK_CHARS.map((char, idx) => {
            if (char === ' ') {
              return (
                <span
                  key={`gap-${idx}`}
                  aria-hidden="true"
                  className="inline-block w-2 sm:w-4 md:w-5 shrink-0"
                />
              );
            }
            const refIdx = spanIndex++;
            return (
              <span
                key={`expand-${idx}`}
                ref={(el) => {
                  charsRef.current[refIdx] = el;
                }}
                data-mark-target-char={refIdx}
                aria-hidden="true"
                className="inline-block"
              >
                {char}
              </span>
            );
          })}
        </h2>

        {/* Scrubbed accent scribble underline */}
        <div aria-hidden="true" className="flex justify-center mt-2">
          <svg
            viewBox="0 0 380 18"
            fill="none"
            className="w-[185px] sm:w-[290px] md:w-[370px] h-3.5 sm:h-4 overflow-visible text-accent"
          >
            <path
              ref={underlinePathRef}
              d="M4 11 C74 5, 148 14, 224 8 C286 3, 336 12, 376 7"
              stroke="currentColor"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>

      {/* Two-Column Split Section: Founder Image (Left) + Text Block (Right) */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: DUR.reveal, ease: EASE.out }}
        className="grid md:grid-cols-12 gap-6 lg:gap-9 items-center relative z-10"
      >
        {/* Left Column: Compact Founder Image Slot */}
        <div className="md:col-span-4 max-w-[290px] sm:max-w-[320px] md:max-w-none mx-auto w-full">
          <div className="relative rounded-2xl border border-fg/[0.12] bg-surface overflow-hidden shadow-xl group">
            <div
              aria-hidden="true"
              className="absolute top-3 left-3 w-6 h-6 border-t-2 border-l-2 border-accent z-20 pointer-events-none"
            />
            <div
              aria-hidden="true"
              className="absolute bottom-3 right-3 w-6 h-6 border-b-2 border-r-2 border-accent z-20 pointer-events-none"
            />

            <div className="h-[220px] sm:h-[245px] md:h-[260px] w-full relative flex flex-col items-center justify-center bg-surface-muted grayscale px-4">
              <div className="w-16 h-16 rounded-full border border-fg/20 bg-fg/[0.04] flex items-center justify-center mb-3">
                <Icon icon="solar:user-rounded-linear" className="w-8 h-8 text-muted" />
              </div>
              <span className="font-display text-base tracking-wider uppercase text-fg">
                Satya Gayathri
              </span>
              <span className="text-[11px] uppercase tracking-[0.18em] text-accent-text mt-1 font-mono-meta">
                Founder Portrait Slot (B&amp;W)
              </span>
              <p className="text-[11px] text-muted mt-2 text-center leading-snug">
                Drop founder B&amp;W portrait here
              </p>
            </div>

            <div className="px-4 py-2.5 border-t border-fg/[0.12] bg-surface flex items-center justify-between">
              <div>
                <p className="font-display text-xs text-fg">
                  Satya Gayathri
                </p>
                <p className="text-[11px] text-muted">Founder, MARK TWELVE</p>
              </div>
              <img
                src="/mark-twelve-scribble.png"
                alt=""
                aria-hidden="true"
                className="h-4 w-auto opacity-85"
              />
            </div>
          </div>
        </div>

        {/* Right Column: Compact Founder Quote & Story Block */}
        <div className="md:col-span-8 space-y-3">
          <span className="inline-block text-[11px] font-bold uppercase tracking-[0.22em] text-accent-text font-mono-meta">
            Our Story &amp; Philosophy
          </span>

          <blockquote className="font-display text-lg sm:text-xl md:text-[1.45rem] text-fg leading-snug">
            &ldquo;A lasting mark isn&apos;t built by chasing trends, it&apos;s built on genuine authority.&rdquo;
          </blockquote>

          <p className="text-xs sm:text-sm text-muted leading-relaxed font-light">
            I understand how much your vision matters, and at Mark Twelve, we give your story the depth it deserves so your audience instantly connects with and trusts your brand.
          </p>

          <div className="rounded-xl border border-fg/[0.12] bg-surface p-3.5 sm:p-4 space-y-1.5">
            <h3 className="font-display text-sm text-fg">
              Ever wondered what the twelve means?
            </h3>
            <p className="text-xs text-muted leading-relaxed">
              To be honest, it&apos;s our founder&apos;s birth date. Beyond that, it&apos;s also the universal rhythm of completeness — the months in a year, the hours on a clock, the geometry of a perfect circle. We fuse your video, digital, branding, and photography into a single, unbroken loop of authority.
            </p>
            <p className="text-xs font-bold text-accent-text">Let&apos;s close your circle.</p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onOpenSayHello}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-accent hover:bg-accent/90 text-on-accent text-xs font-bold tracking-wide transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <span>Say Hello!</span>
              <Icon icon="solar:arrow-right-linear" className="w-4 h-4" />
            </button>

            <a
              href="#cases"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-fg/15 text-xs font-semibold text-fg hover:border-accent transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <span>Explore Our Work</span>
            </a>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
