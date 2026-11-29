import React, { useEffect, useRef } from 'react';
import { gsap } from '../lib/gsap';
import { MARK_CHARS, MARK_TRANSITION_CONSTANTS } from '../lib/markTransition';

/**
 * ScrollMarkRail — Left-side sticky vertical "MARK TWELVE" rail in Inter 100 (accent).
 * Driven by CSS variables (--rail-w: 12vw desktop, 10vw mobile).
 * Pure scrub-driven fromTo timelines (no state flags, no transforms on rail ancestors).
 */
export default function ScrollMarkRail() {
  const railRef = useRef(null);
  const innerRef = useRef(null);
  const charsRef = useRef([]);
  const scribbleLineRef = useRef(null);

  useEffect(() => {
    const rail = railRef.current;
    const inner = innerRef.current;
    const linePath = scribbleLineRef.current;
    const heroEl = document.getElementById('home');
    const preFooterEl = document.getElementById('pre-footer-mark');
    if (!rail || !inner || !heroEl || !preFooterEl) return;

    const charEls = charsRef.current.filter(Boolean);
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let pathLength = 220;
    if (linePath) {
      pathLength = linePath.getTotalLength() || 220;
      linePath.style.strokeDasharray = `${pathLength}`;
    }

    if (prefersReducedMotion) {
      gsap.set(charEls, { opacity: 1, y: 0 });
      gsap.set(inner, { opacity: 1 });
      if (linePath) linePath.style.strokeDashoffset = '0';
      return;
    }

    const ctx = gsap.context(() => {
      // 1. Top-to-bottom scrub reveal (M -> E)
      const revealTl = gsap.timeline({
        scrollTrigger: {
          trigger: heroEl,
          start: MARK_TRANSITION_CONSTANTS.railStart,
          endTrigger: preFooterEl,
          end: MARK_TRANSITION_CONSTANTS.railEnd,
          scrub: true,
          invalidateOnRefresh: true,
        },
      });

      revealTl.fromTo(
        charEls,
        { opacity: 0, y: -8 },
        {
          opacity: 1,
          y: 0,
          duration: MARK_TRANSITION_CONSTANTS.railRevealDuration,
          stagger: MARK_TRANSITION_CONSTANTS.railRevealStagger,
          ease: 'none',
        },
        0
      );

      if (linePath) {
        const totalSpan =
          (charEls.length - 1) * MARK_TRANSITION_CONSTANTS.railRevealStagger +
          MARK_TRANSITION_CONSTANTS.railRevealDuration;

        revealTl.fromTo(
          linePath,
          { strokeDashoffset: pathLength },
          { strokeDashoffset: 0, duration: totalSpan, ease: 'none' },
          0
        );
      }

      // 2. Fade-out the entire rail inner just BEFORE PreFooter handoff starts.
      //    Timing aligns with handoffStart so both transitions sync.
      gsap.fromTo(
        inner,
        { opacity: 1 },
        {
          opacity: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: preFooterEl,
            start: 'top 86%',   // slightly before handoffStart:'top 82%'
            end:   'top 76%',   // fully gone before chars start flying
            scrub: true,
            invalidateOnRefresh: true,
          },
        }
      );
    }, railRef);

    return () => ctx.revert();
  }, []);

  let charIndex = 0;

  return (
    <aside
      id="rail"
      ref={railRef}
      data-mark-rail="true"
      aria-hidden="true"
      className="fixed left-0 top-1/2 -translate-y-1/2 z-20 pointer-events-none select-none flex items-center justify-center"
      style={{ width: 'var(--rail-w)' }}
    >
      <div ref={innerRef} className="relative flex items-center justify-center gap-1 md:gap-1.5">
        <div className="flex flex-col items-center gap-[5px] sm:gap-1.5 md:gap-2">
          {MARK_CHARS.map((char, idx) => {
            if (char === ' ') {
              return <span key={`space-${idx}`} className="h-2 sm:h-3" />;
            }
            const refIdx = charIndex++;

            return (
              <span
                key={`char-${idx}`}
                className="relative flex items-center justify-center leading-none"
              >
                <span
                  ref={(el) => {
                    charsRef.current[refIdx] = el;
                  }}
                  data-mark-rail-char={refIdx}
                  className="inline-block uppercase leading-[0.88] text-accent"
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontWeight: 100,
                    fontSize: 'clamp(10px, min(5.2vh, calc(var(--rail-w) * 0.48)), 22px)',
                  }}
                >
                  {char}
                </span>
              </span>
            );
          })}
        </div>

        {/* Thin accent scribble progress line growing top-to-bottom beside the rail */}
        <svg
          data-mark-rail-line="true"
          viewBox="0 0 10 220"
          fill="none"
          className="w-1.5 md:w-2 h-44 sm:h-52 md:h-60 overflow-visible shrink-0 text-accent"
        >
          <path
            ref={scribbleLineRef}
            d="M5 2 C3.4 24, 6.8 46, 4.6 70 C2.9 92, 6.9 114, 4.8 136 C3.2 158, 6.6 180, 4.9 202 C4.3 210, 5.4 215, 5 218"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </aside>
  );
}
