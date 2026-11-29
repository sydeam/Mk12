import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  MARK_CHARS,
  MARK_TRANSITION_CONSTANTS,
  buildMarkerClipPath,
  ensureMarkFonts,
} from '../lib/markTransition';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * ScrollMarkRail — Left-side sticky vertical "MARK TWELVE" rail in Inter 100 (#d8503f).
 * Scrubs each vertical letter bottom-to-top using an irregular marker-edge clip-path,
 * paired with a thin #d8503f red scribble progress line beside the rail.
 * Hands off seamlessly to PreFooterSection when entering #pre-footer-mark.
 */
export default function ScrollMarkRail() {
  const railRef = useRef(null);
  const charsRef = useRef([]);
  const scribbleLineRef = useRef(null);

  useEffect(() => {
    ensureMarkFonts();

    const rail = railRef.current;
    const linePath = scribbleLineRef.current;
    const scroller = document.getElementById('landing-view');
    const heroEl = document.getElementById('home');
    const preFooterEl = document.getElementById('pre-footer-mark');
    if (!rail || !scroller || !heroEl || !preFooterEl) return;

    const charEls = charsRef.current.filter(Boolean);
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let pathLength = 220;
    if (linePath) {
      pathLength = linePath.getTotalLength() || 220;
      linePath.style.strokeDasharray = `${pathLength}`;
      linePath.style.strokeDashoffset = prefersReducedMotion ? '0' : `${pathLength}`;
    }

    if (prefersReducedMotion) {
      charEls.forEach((el) => {
        el.style.clipPath = 'none';
        el.style.opacity = '1';
      });
      rail.style.opacity = '1';
      return;
    }

    // Initialize all letters clipped — reveal top-to-bottom so M reveals first
    charEls.forEach((el, idx) => {
      el.style.clipPath = buildMarkerClipPath(0, idx);
      el.style.opacity = '1';
    });

    const proxies = charEls.map(() => ({ reveal: 0 }));
    const lineProxy = { progress: 0 };

    const ctx = gsap.context(() => {
      const revealTl = gsap.timeline({
        scrollTrigger: {
          trigger: heroEl,
          scroller,
          start: MARK_TRANSITION_CONSTANTS.railStart,
          endTrigger: preFooterEl,
          end: MARK_TRANSITION_CONSTANTS.railEnd,
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      });

      // Top-to-bottom: letter 0 (M) starts first, letter 9 (E) last
      const totalChars = proxies.length;
      proxies.forEach((proxy, idx) => {
        const startAt = idx * MARK_TRANSITION_CONSTANTS.railRevealStagger;

        revealTl.to(
          proxy,
          {
            reveal: 1,
            duration: MARK_TRANSITION_CONSTANTS.railRevealDuration,
            ease: 'power2.out',
            onUpdate: () => {
              const el = charEls[idx];
              if (el) {
                el.style.clipPath = buildMarkerClipPath(proxy.reveal, idx);
              }
            },
          },
          startAt
        );
      });

      // Accompany letters with the thin #d8503f scribble progress line growing bottom-to-top
      const totalSpan =
        (totalChars - 1) * MARK_TRANSITION_CONSTANTS.railRevealStagger +
        MARK_TRANSITION_CONSTANTS.railRevealDuration;

      revealTl.to(
        lineProxy,
        {
          progress: 1,
          duration: totalSpan,
          ease: 'none',
          onUpdate: () => {
            if (linePath) {
              linePath.style.strokeDashoffset = `${pathLength * (1 - lineProxy.progress)}`;
            }
          },
        },
        0
      );
    }, railRef);

    const refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 140);
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }

    return () => {
      window.clearTimeout(refreshTimer);
      ctx.revert();
    };
  }, []);

  let charIndex = 0;

  return (
    <aside
      ref={railRef}
      data-mark-rail="true"
      aria-hidden="true"
      className="fixed left-0 top-1/2 -translate-y-1/2 w-10 md:w-14 z-20 pointer-events-none select-none flex items-center justify-center"
    >
      <div className="relative flex items-center justify-center gap-0.5 md:gap-1">
        <div className="flex flex-col items-center gap-[6px] sm:gap-2 md:gap-2.5">
          {MARK_CHARS.map((char, idx) => {
            if (char === ' ') {
              return <span key={`space-${idx}`} className="h-2 sm:h-3" />;
            }
            const refIdx = charIndex++;

            return (
              <span
                key={`char-${idx}`}
                className="relative flex items-center justify-center w-4 h-4 sm:w-5 sm:h-5"
              >
                <span
                  ref={(el) => {
                    charsRef.current[refIdx] = el;
                  }}
                  data-mark-rail-char={refIdx}
                  className="inline-block uppercase leading-none text-[10px] sm:text-[11px] md:text-[13px] will-change-[clip-path,opacity]"
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontWeight: 100,
                    color: MARK_TRANSITION_CONSTANTS.markRedHex,
                    /* Upright — no rotation */
                  }}
                >
                  {char}
                </span>
              </span>
            );
          })}
        </div>

        {/* Thin #d8503f red scribble progress line growing top-to-bottom beside the rail */}
        <svg
          data-mark-rail-line="true"
          viewBox="0 0 10 220"
          fill="none"
          className="w-1.5 md:w-2 h-44 sm:h-52 md:h-60 overflow-visible shrink-0"
        >
          <path
            ref={scribbleLineRef}
            d="M5 2 C3.4 24, 6.8 46, 4.6 70 C2.9 92, 6.9 114, 4.8 136 C3.2 158, 6.6 180, 4.9 202 C4.3 210, 5.4 215, 5 218"
            stroke={MARK_TRANSITION_CONSTANTS.markRedHex}
            strokeWidth="1.35"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </aside>
  );
}
