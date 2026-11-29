import React, { useEffect, useRef } from 'react';
import { Icon } from '@iconify/react';
import { motion } from 'motion/react';
import { gsap, ScrollTrigger } from '../lib/gsap';
import { MARK_CHARS, MARK_TRANSITION_CONSTANTS } from '../lib/markTransition';
import { DUR, EASE } from '../lib/motion';

/**
 * PreFooterSection — Vertical-to-Horizontal Letter Transition.
 *
 * Fix strategy:
 * - Replace lazy-getter fromTo (measures rects once at setup) with a
 *   pure onUpdate(self) callback that re-measures every scrub tick.
 * - At u >= 1 we clear position/transform so the in-flow static char
 *   is visible and no absolutely-positioned ghost lingers.
 * - At u <= 0 we hide the target char (rail char is fully visible).
 * - section overflow: visible so mid-flight chars can escape bounds.
 */
export default function PreFooterSection({ onOpenSayHello }) {
  const sectionRef    = useRef(null);
  const markBlockRef  = useRef(null);
  const headingRef    = useRef(null);
  const charsRef      = useRef([]);
  const underlinePathRef = useRef(null);

  /* ── Responsive font fit ── */
  useEffect(() => {
    const markBlock = markBlockRef.current;
    const heading   = headingRef.current;
    if (!markBlock || !heading) return;

    const fitHeading = () => {
      const available = markBlock.clientWidth;
      if (!available) return;
      heading.style.fontSize = '';                    // reset first
      const natural = parseFloat(getComputedStyle(heading).fontSize) || 64;
      heading.style.fontSize = `${Math.min(82, Math.max(18, Math.floor((available * 0.94) / 9.4)))}px`;
      const sw = heading.scrollWidth;
      if (sw > available && sw > 0) {
        heading.style.fontSize = `${Math.max(14, Math.floor(natural * (available / sw) * 0.97))}px`;
      }
    };

    fitHeading();
    const ro = new ResizeObserver(() => { fitHeading(); ScrollTrigger.refresh(); });
    ro.observe(markBlock);
    document.fonts?.ready?.then(() => { fitHeading(); ScrollTrigger.refresh(); });
    return () => ro.disconnect();
  }, []);

  /* ── onUpdate scrub-driven transition ── */
  useEffect(() => {
    const section      = sectionRef.current;
    const markBlock    = markBlockRef.current;
    const heading      = headingRef.current;
    const underlinePath = underlinePathRef.current;
    if (!section || !markBlock || !heading) return;

    const targetEls = charsRef.current.filter(Boolean);
    const count     = targetEls.length;              // 10 non-space chars
    const reduced   = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Underline setup
    let underlineLen = 420;
    if (underlinePath) {
      underlineLen = underlinePath.getTotalLength() || 420;
      underlinePath.style.strokeDasharray = `${underlineLen}`;
      underlinePath.style.strokeDashoffset = `${underlineLen}`;
    }

    if (reduced) {
      gsap.set(targetEls, { clearProps: 'all' });
      if (underlinePath) underlinePath.style.strokeDashoffset = '0';
      return;
    }

    // Stagger math: each char's local progress window
    const staggerFraction = MARK_TRANSITION_CONSTANTS.morphStaggerSec /
      MARK_TRANSITION_CONSTANTS.morphCharDurationSec;
    const totalWindow = 1 - staggerFraction * (count - 1); // fraction of global progress each char spans

    /**
     * applyMorphFrame — called on every ScrollTrigger scrub tick.
     * Re-measures getBoundingClientRect fresh each call → no drift.
     */
    const applyMorphFrame = (progress) => {
      const railChars = Array.from(document.querySelectorAll('[data-mark-rail-char]'));
      const sectionRect = section.getBoundingClientRect();

      targetEls.forEach((targetEl, idx) => {
        const railEl = railChars[idx];

        // local progress for this char (0..1)
        const start = idx * staggerFraction;
        const u = totalWindow > 0
          ? Math.max(0, Math.min(1, (progress - start) / totalWindow))
          : (progress >= start ? 1 : 0);

        if (u >= 1) {
          // ✅ Arrived — restore to static in-flow; hide rail char
          targetEl.style.position  = '';
          targetEl.style.left      = '';
          targetEl.style.top       = '';
          targetEl.style.transform = '';
          targetEl.style.opacity   = '1';
          targetEl.style.willChange = '';
          if (railEl) railEl.style.opacity = '0';
        } else if (u <= 0) {
          // ✅ Not started — hide target; show rail char
          targetEl.style.position  = '';
          targetEl.style.left      = '';
          targetEl.style.top       = '';
          targetEl.style.transform = '';
          targetEl.style.opacity   = '0';
          targetEl.style.willChange = '';
          if (railEl) railEl.style.opacity = '1';
        } else {
          // ✅ Mid-flight — absolutely position, interpolate fresh rects
          const railRect    = railEl ? railEl.getBoundingClientRect() : null;
          const targetRect  = targetEl.getBoundingClientRect();

          // Destination: target char's current in-flow position (section-relative)
          const endX = targetRect.left + targetRect.width  * 0.5 - sectionRect.left;
          const endY = targetRect.top  + targetRect.height * 0.5 - sectionRect.top;

          // Origin: rail char centre (section-relative)
          let startX = endX;
          let startY = endY;
          if (railRect) {
            startX = railRect.left + railRect.width  * 0.5 - sectionRect.left;
            startY = railRect.top  + railRect.height * 0.5 - sectionRect.top;
          }

          // Scale: rail fontSize → heading fontSize
          const headingSize = parseFloat(getComputedStyle(heading).fontSize) || 64;
          const railSize    = railEl ? (parseFloat(getComputedStyle(railEl).fontSize) || 14) : 14;
          const startScale  = railSize / Math.max(headingSize, 1);
          const curScale    = startScale + (1 - startScale) * u;

          const curX = startX + (endX - startX) * u;
          const curY = startY + (endY - startY) * u;

          targetEl.style.position   = 'absolute';
          targetEl.style.left       = '0';
          targetEl.style.top        = '0';
          targetEl.style.willChange = 'transform, opacity';
          targetEl.style.transform  =
            `translate(${curX}px, ${curY}px) translate(-50%, -50%) scale(${curScale})`;
          targetEl.style.opacity    = `${u}`;

          if (railEl) railEl.style.opacity = `${1 - u}`;
        }
      });

      // Underline scrub
      if (underlinePath) {
        const pct = Math.max(0, Math.min(1, (progress - 0.82) / 0.18));
        underlinePath.style.strokeDashoffset = `${underlineLen * (1 - pct)}`;
      }
    };

    let ctx = null;
    let cancelled = false;

    const setup = async () => {
      try { if (document.fonts?.ready) await document.fonts.ready; } catch {}
      if (cancelled) return;

      // Reset target chars to hidden before ST kicks in
      gsap.set(targetEls, { opacity: 0, clearProps: 'position,left,top,transform,willChange' });

      ctx = gsap.context(() => {
        ScrollTrigger.create({
          trigger: markBlock,
          start: MARK_TRANSITION_CONSTANTS.handoffStart,
          end:   MARK_TRANSITION_CONSTANTS.handoffEnd,
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate:  (self) => applyMorphFrame(self.progress),
          onRefresh: (self) => applyMorphFrame(self.progress),
          onLeaveBack: () => applyMorphFrame(0),
        });
      }, sectionRef);

      ScrollTrigger.refresh();
    };

    setup();

    return () => {
      cancelled = true;
      // On unmount, restore target els to avoid stale absolute positioning
      targetEls.forEach((el) => {
        if (!el) return;
        el.style.position  = '';
        el.style.left      = '';
        el.style.top       = '';
        el.style.transform = '';
        el.style.opacity   = '';
        el.style.willChange = '';
      });
      ctx?.revert();
    };
  }, []);

  let spanIndex = 0;

  return (
    <section
      id="story"
      ref={sectionRef}
      /* overflow: visible — mid-flight chars escape section bounds */
      className="relative py-8 sm:py-10 px-6 max-w-6xl mx-auto
                 min-h-[calc(100vh-5.5rem)] flex flex-col justify-center"
      style={{ overflow: 'visible' }}
    >
      {/* Pre-Footer Vertical-to-Horizontal Expansion */}
      <div
        id="pre-footer-mark"
        ref={markBlockRef}
        className="border-t border-b border-fg/[0.12] py-3.5 sm:py-5 mb-5 sm:mb-7 relative z-10"
        /* position:relative so absolute mid-flight chars are relative to this block */
        style={{ position: 'relative' }}
      >
        <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.24em] text-accent-text font-mono-meta mb-2">
          <span>The Geometry of Completeness</span>
          <span>12 · Unbroken Loop</span>
        </div>

        <h2
          ref={headingRef}
          className="font-display text-fg whitespace-nowrap select-none
                     flex items-center justify-between w-full"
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
                ref={(el) => { charsRef.current[refIdx] = el; }}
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

      {/* Two-Column Split: Founder + Quote */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: DUR.reveal, ease: EASE.out }}
        className="grid md:grid-cols-12 gap-6 lg:gap-9 items-center relative z-10"
      >
        {/* Left Column: Founder Image Slot */}
        <div className="md:col-span-4 max-w-[290px] sm:max-w-[320px] md:max-w-none mx-auto w-full">
          <div className="relative rounded-2xl border border-fg/[0.12] bg-surface overflow-hidden shadow-xl group">
            <div aria-hidden="true" className="absolute top-3 left-3 w-6 h-6 border-t-2 border-l-2 border-accent z-20 pointer-events-none" />
            <div aria-hidden="true" className="absolute bottom-3 right-3 w-6 h-6 border-b-2 border-r-2 border-accent z-20 pointer-events-none" />

            <div className="h-[220px] sm:h-[245px] md:h-[260px] w-full relative flex flex-col
                            items-center justify-center bg-surface-muted grayscale px-4">
              <div className="w-16 h-16 rounded-full border border-fg/20 bg-fg/[0.04]
                              flex items-center justify-center mb-3">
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
                <p className="font-display text-xs text-fg">Satya Gayathri</p>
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

        {/* Right Column: Quote & Story */}
        <div className="md:col-span-8 space-y-3">
          <span className="inline-block text-[11px] font-bold uppercase tracking-[0.22em] text-accent-text font-mono-meta">
            Our Story &amp; Philosophy
          </span>

          <blockquote className="font-display text-lg sm:text-xl md:text-[1.45rem] text-fg leading-snug">
            &ldquo;A lasting mark isn&apos;t built by chasing trends, it&apos;s built on genuine authority.&rdquo;
          </blockquote>

          <p className="text-xs sm:text-sm text-muted leading-relaxed font-light">
            I understand how much your vision matters, and at Mark Twelve, we give your story
            the depth it deserves so your audience instantly connects with and trusts your brand.
          </p>

          <div className="rounded-xl border border-fg/[0.12] bg-surface p-3.5 sm:p-4 space-y-1.5">
            <h3 className="font-display text-sm text-fg">Ever wondered what the twelve means?</h3>
            <p className="text-xs text-muted leading-relaxed">
              To be honest, it&apos;s our founder&apos;s birth date. Beyond that, it&apos;s also the
              universal rhythm of completeness — the months in a year, the hours on a clock, the
              geometry of a perfect circle. We fuse your video, digital, branding, and photography
              into a single, unbroken loop of authority.
            </p>
            <p className="text-xs font-bold text-accent-text">Let&apos;s close your circle.</p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onOpenSayHello}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl
                         bg-accent hover:bg-accent/90 text-on-accent text-xs font-bold
                         tracking-wide transition-colors duration-300
                         focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <span>Say Hello!</span>
              <Icon icon="solar:arrow-right-linear" className="w-4 h-4" />
            </button>

            <a
              href="#cases"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl
                         border border-fg/15 text-xs font-semibold text-fg
                         hover:border-accent transition-colors duration-300
                         focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <span>Explore Our Work</span>
            </a>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
