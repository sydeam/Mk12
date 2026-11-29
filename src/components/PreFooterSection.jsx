import React, { useEffect, useRef } from 'react';
import { Icon } from '@iconify/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  MARK_CHARS,
  MARK_TRANSITION_CONSTANTS,
  ensureMarkFonts,
  evalArrivalOvershoot,
  mixHexColor,
  smoothstep,
} from '../lib/markTransition';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * PreFooterSection — Pre-Footer Vertical-to-Horizontal Letter Transition & Founder Split.
 *
 * Fix notes (v3):
 * - Dropped createPortal / body-fixed flight layer. Flight spans now live inside a
 *   position:absolute overlay child of the section. This anchors them to the section's
 *   own coordinate space so they never drift when the section scrolls past the viewport,
 *   and scroll-up scrubbing is fully deterministic.
 * - applyMorphFrame converts getBoundingClientRect() values into section-relative coords,
 *   so translate3d values are always section-local — no viewport offset accumulates.
 * - At u>=0.998 (arrived) flight el gets opacity:0 and in-flow target gets opacity:1.
 *   At u<=0.002 (fully reversed) rail char is restored and both flight/target are hidden.
 */
export default function PreFooterSection({ onOpenSayHello }) {
  const sectionRef = useRef(null);
  const preFooterMarkRef = useRef(null);
  const headingRef = useRef(null);
  const charsRef = useRef([]);
  // Flight chars live inside a section-relative overlay (no portal).
  const flightOverlayRef = useRef(null);
  const flightCharsRef = useRef([]);
  const underlinePathRef = useRef(null);
  const founderSplitRef = useRef(null);

  useEffect(() => {
    ensureMarkFonts();

    const section = sectionRef.current;
    const markBlock = preFooterMarkRef.current;
    const heading = headingRef.current;
    const flightOverlay = flightOverlayRef.current;
    const underlinePath = underlinePathRef.current;
    const founderSplit = founderSplitRef.current;
    const scroller = document.getElementById('landing-view');
    if (!section || !markBlock || !heading || !scroller) return;

    const targetEls = charsRef.current.filter(Boolean);
    const flightEls = flightCharsRef.current.filter(Boolean);
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let underlineLen = 420;
    if (underlinePath) {
      underlineLen = underlinePath.getTotalLength() || 420;
      underlinePath.style.strokeDasharray = `${underlineLen}`;
      underlinePath.style.strokeDashoffset = prefersReducedMotion ? '0' : `${underlineLen}`;
    }

    if (prefersReducedMotion) {
      targetEls.forEach((el) => {
        el.style.opacity = '1';
        el.style.transform = 'none';
      });
      if (flightOverlay) flightOverlay.style.display = 'none';
      if (founderSplit) {
        founderSplit.style.opacity = '1';
        founderSplit.style.transform = 'none';
      }
      return;
    }

    // ── Init ──────────────────────────────────────────────────────────────────
    // Target (in-flow) chars: invisible; they appear only when transition completes.
    targetEls.forEach((el) => {
      el.style.opacity = '0';
      el.style.willChange = 'opacity';
    });
    // Flight overlay: positioned absolutely inside section, hidden until needed.
    if (flightOverlay) {
      flightOverlay.style.display = 'block';
      flightOverlay.style.opacity = '1';
    }
    flightEls.forEach((el) => {
      el.style.opacity = '0';
      el.style.willChange = 'transform, opacity';
    });
    if (founderSplit) {
      gsap.set(founderSplit, { opacity: 0, y: 20 });
    }

    // ── Payoff helpers ────────────────────────────────────────────────────────
    let payoffTriggered = false;
    let underlineTween = null;
    let founderTween = null;

    const triggerPayoff = () => {
      if (payoffTriggered) return;
      payoffTriggered = true;
      if (underlinePath) {
        if (underlineTween) underlineTween.kill();
        underlineTween = gsap.to(underlinePath, {
          strokeDashoffset: 0,
          duration: MARK_TRANSITION_CONSTANTS.underlineDurationSec,
          ease: 'power2.out',
        });
      }
      if (founderSplit) {
        if (founderTween) founderTween.kill();
        founderTween = gsap.to(founderSplit, {
          opacity: 1,
          y: 0,
          duration: MARK_TRANSITION_CONSTANTS.founderFadeDurationSec,
          ease: 'power2.out',
        });
      }
    };

    const resetPayoff = () => {
      if (!payoffTriggered) return;
      payoffTriggered = false;
      if (underlinePath) {
        if (underlineTween) underlineTween.kill();
        underlineTween = gsap.to(underlinePath, {
          strokeDashoffset: underlineLen,
          duration: 0.22,
          ease: 'power2.in',
        });
      }
      if (founderSplit) {
        if (founderTween) founderTween.kill();
        founderTween = gsap.to(founderSplit, {
          opacity: 0,
          y: 20,
          duration: 0.22,
          ease: 'power2.in',
        });
      }
    };

    const getSettledColorHex = () => {
      const theme = document.documentElement.getAttribute('data-theme');
      return theme === 'light'
        ? MARK_TRANSITION_CONSTANTS.settledLightHex
        : MARK_TRANSITION_CONSTANTS.settledDarkHex;
    };

    const charProxies = targetEls.map(() => ({ t: 0 }));

    // ── Core morph frame ──────────────────────────────────────────────────────
    // All positions are converted to section-relative coords so the flight overlay
    // (position:absolute inside section) never drifts with the viewport.
    const ctx = gsap.context(() => {
      const applyMorphFrame = (overallProgress) => {
        const railCharEls = Array.from(document.querySelectorAll('[data-mark-rail-char]'));
        const railLineEl = document.querySelector('[data-mark-rail-line]');
        const settledHex = getSettledColorHex();

        // Fade the rail scribble line out as the morph progresses
        if (railLineEl) {
          const lineFade = 1 - smoothstep(0, 0.32, overallProgress);
          railLineEl.style.opacity = `${lineFade}`;
        }

        const headingComputedSize = parseFloat(getComputedStyle(heading).fontSize) || 64;
        // Section's bounding rect for coordinate conversion
        const sectionRect = section.getBoundingClientRect();

        charProxies.forEach((proxy, idx) => {
          const u = proxy.t;
          const railEl = railCharEls[idx];
          const targetEl = targetEls[idx];
          const flightEl = flightEls[idx];
          if (!targetEl || !flightEl) return;

          // ── Fully reversed: show rail char, hide everything else ──────────
          if (u <= 0.002) {
            if (railEl) railEl.style.opacity = '1';
            flightEl.style.opacity = '0';
            flightEl.style.transform = 'none';
            targetEl.style.opacity = '0';
            return;
          }

          // ── Arrived: hide flight el, show in-flow target ─────────────────
          if (u >= 0.998) {
            if (railEl) railEl.style.opacity = '0';
            flightEl.style.opacity = '0';
            flightEl.style.transform = 'none';
            flightEl.style.willChange = 'auto';
            targetEl.style.opacity = '1';
            targetEl.style.willChange = 'auto';
            return;
          }

          // ── Mid-flight ───────────────────────────────────────────────────
          if (railEl) railEl.style.opacity = '0';
          targetEl.style.opacity = '0';

          const targetRect = targetEl.getBoundingClientRect();
          const railRect = railEl ? railEl.getBoundingClientRect() : targetRect;

          // Convert viewport-relative rects into section-relative coords.
          // This keeps the transform values stable regardless of scroll position.
          const startX = (railRect.left + railRect.width * 0.5) - sectionRect.left;
          const startY = (railRect.top + railRect.height * 0.5) - sectionRect.top;
          const endX = (targetRect.left + targetRect.width * 0.5) - sectionRect.left;
          const endY = (targetRect.top + targetRect.height * 0.5) - sectionRect.top;

          const curX = startX + (endX - startX) * u;
          const curY = startY + (endY - startY) * u;

          const railFontSize = railEl ? parseFloat(getComputedStyle(railEl).fontSize) || 13 : 13;
          const startScale = railFontSize / Math.max(headingComputedSize, 1);
          const baseScale = startScale + (1 - startScale) * u;
          const scale = baseScale * evalArrivalOvershoot(u);
          // Start slightly rotated (upright letters on rail, 0deg; keep it upright all along)
          const rotDeg = 0; // letters are already upright on rail; no rotation needed

          const thinEl = flightEl.querySelector('[data-flight-thin]');
          const boldEl = flightEl.querySelector('[data-flight-bold]');
          const fontBlend = smoothstep(0.18, 0.72, u);
          if (thinEl) thinEl.style.opacity = `${1 - fontBlend}`;
          if (boldEl) boldEl.style.opacity = `${fontBlend}`;

          flightEl.style.opacity = '1';
          flightEl.style.fontSize = `${headingComputedSize}px`;
          flightEl.style.color = mixHexColor(
            MARK_TRANSITION_CONSTANTS.markRedHex,
            settledHex,
            u
          );
          // Translate relative to the section's top-left corner
          flightEl.style.transform = `translate3d(${curX}px, ${curY}px, 0) translate(-50%, -50%) rotate(${rotDeg}deg) scale(${scale.toFixed(4)})`;
        });

        if (overallProgress >= 0.985) {
          triggerPayoff();
        } else if (overallProgress < 0.92) {
          resetPayoff();
        }
      };

      const morphTl = gsap.timeline({
        scrollTrigger: {
          trigger: markBlock,
          scroller,
          start: MARK_TRANSITION_CONSTANTS.handoffStart,
          end: MARK_TRANSITION_CONSTANTS.handoffEnd,
          // scrub:1 gives smooth, accurate forward & reverse without overshoot lag
          scrub: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => applyMorphFrame(self.progress),
          onRefresh: (self) => applyMorphFrame(self.progress),
        },
      });

      charProxies.forEach((proxy, idx) => {
        morphTl.to(
          proxy,
          {
            t: 1,
            duration: MARK_TRANSITION_CONSTANTS.morphCharDurationSec,
            ease: MARK_TRANSITION_CONSTANTS.morphEase,
          },
          idx * MARK_TRANSITION_CONSTANTS.morphStaggerSec
        );
      });
    }, sectionRef);

    const refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 160);
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }

    return () => {
      window.clearTimeout(refreshTimer);
      if (underlineTween) underlineTween.kill();
      if (founderTween) founderTween.kill();
      ctx.revert();
    };
  }, []);

  let spanIndex = 0;

  return (
    <section
      id="story"
      ref={sectionRef}
      className="relative py-8 sm:py-10 px-6 max-w-6xl mx-auto min-h-[calc(100vh-5.5rem)] flex flex-col justify-center"
    >
      {/*
        Flight overlay — position:absolute inside the section so the
        flight spans move with the section, never with the viewport.
        overflow:visible so letters can reach their rail source above.
      */}
      <div
        ref={flightOverlayRef}
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none select-none z-30 overflow-visible"
        style={{ display: 'none' }}
      >
        {MARK_CHARS.map((char, idx) => {
          if (char === ' ') return null;
          const refIdx = Array.from(MARK_CHARS.slice(0, idx)).filter((c) => c !== ' ').length;
          return (
            <span
              key={`flight-${idx}`}
              ref={(el) => {
                flightCharsRef.current[refIdx] = el;
              }}
              aria-hidden="true"
              className="absolute top-0 left-0 inline-flex items-center justify-center uppercase leading-[0.9] opacity-0"
              style={{ transformOrigin: 'center center', willChange: 'transform, opacity' }}
            >
              <span
                data-flight-thin="true"
                className="inline-block"
                style={{ fontFamily: "'Inter', sans-serif", fontWeight: 100 }}
              >
                {char}
              </span>
              <span
                data-flight-bold="true"
                className="absolute inset-0 inline-flex items-center justify-center opacity-0"
                style={{
                  fontFamily: "'Bebas Neue', 'Syne', 'Space Grotesk', sans-serif",
                  fontWeight: 700,
                }}
              >
                {char}
              </span>
            </span>
          );
        })}
      </div>

      {/* Pre-Footer Vertical-to-Horizontal Expansion */}
      <div
        id="pre-footer-mark"
        ref={preFooterMarkRef}
        className="border-t border-b border-white/10 theme-border py-3.5 sm:py-5 mb-5 sm:mb-7 overflow-hidden relative z-10"
      >
        <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.24em] text-[#D94F3D] font-grotesk mb-2">
          <span>The Geometry of Completeness</span>
          <span>12 · Unbroken Loop</span>
        </div>

        <h2
          ref={headingRef}
          className="uppercase text-white theme-text-primary text-center whitespace-nowrap select-none leading-[0.92] flex items-center justify-center max-w-full tracking-[0.04em]"
          style={{
            fontFamily: "'Bebas Neue', 'Syne', 'Space Grotesk', sans-serif",
            fontWeight: 700,
            fontSize: 'clamp(1.85rem, 6.8vw, 4.9rem)',
          }}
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
                className="inline-block will-change-[opacity]"
              >
                {char}
              </span>
            );
          })}
        </h2>

        {/* Completion payoff: <0.6s red scribble underline sweep */}
        <div aria-hidden="true" className="flex justify-center mt-1.5 sm:mt-2">
          <svg
            viewBox="0 0 380 18"
            fill="none"
            className="w-[185px] sm:w-[290px] md:w-[370px] h-3.5 sm:h-4 overflow-visible"
          >
            <path
              ref={underlinePathRef}
              d="M4 11 C74 5, 148 14, 224 8 C286 3, 336 12, 376 7"
              stroke={MARK_TRANSITION_CONSTANTS.markRedHex}
              strokeWidth="2.8"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>

      {/* Two-Column Split Section: Founder Image (Left) + Text Block (Right) */}
      <div
        ref={founderSplitRef}
        className="grid md:grid-cols-12 gap-6 lg:gap-9 items-center relative z-10"
      >
        {/* Left Column: Compact Founder Image Slot */}
        <div className="md:col-span-4 max-w-[290px] sm:max-w-[320px] md:max-w-none mx-auto w-full">
          <div className="relative rounded-2xl border border-white/15 theme-border bg-[#121216] theme-surface overflow-hidden shadow-xl group">
            <div
              aria-hidden="true"
              className="absolute top-3 left-3 w-6 h-6 border-t-2 border-l-2 border-[#D94F3D] z-20 pointer-events-none"
            />
            <div
              aria-hidden="true"
              className="absolute bottom-3 right-3 w-6 h-6 border-b-2 border-r-2 border-[#D94F3D] z-20 pointer-events-none"
            />

            <div className="h-[220px] sm:h-[245px] md:h-[260px] w-full relative flex flex-col items-center justify-center bg-gradient-to-b from-[#1A1A20] via-[#101014] to-[#0A0A0C] grayscale px-4">
              <div className="w-16 h-16 rounded-full border border-white/20 bg-white/5 flex items-center justify-center mb-3">
                <Icon icon="solar:user-rounded-linear" className="w-8 h-8 text-neutral-300" />
              </div>
              <span className="font-display text-base font-bold tracking-wider uppercase text-white">
                Satya Gayathri
              </span>
              <span className="text-[11px] uppercase tracking-[0.18em] text-[#D94F3D] mt-1 font-grotesk">
                Founder Portrait Slot (B&amp;W)
              </span>
              <p className="text-[11px] text-neutral-400 mt-2 text-center leading-snug">
                Drop founder B&amp;W portrait here
              </p>
            </div>

            <div className="px-4 py-2.5 border-t border-white/10 theme-border bg-black/40 theme-surface-alt flex items-center justify-between">
              <div>
                <p className="font-display font-bold text-xs text-white theme-text-primary">
                  Satya Gayathri
                </p>
                <p className="text-[11px] text-neutral-400 theme-text-muted">Founder, MARK TWELVE</p>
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
          <span className="inline-block text-[11px] font-bold uppercase tracking-[0.22em] text-[#D94F3D] font-grotesk">
            Our Story &amp; Philosophy
          </span>

          <blockquote className="font-display text-lg sm:text-xl md:text-[1.45rem] font-bold text-white theme-text-primary leading-snug">
            &ldquo;A lasting mark isn&apos;t built by chasing trends, it&apos;s built on genuine authority.&rdquo;
          </blockquote>

          <p className="text-xs sm:text-sm text-neutral-300 theme-text-secondary leading-relaxed font-light">
            I understand how much your vision matters, and at Mark Twelve, we give your story the depth it deserves so your audience instantly connects with and trusts your brand.
          </p>

          <div className="rounded-xl border border-white/10 theme-border bg-white/[0.03] theme-surface p-3.5 sm:p-4 space-y-1.5">
            <h3 className="font-display text-sm font-bold text-white theme-text-primary">
              Ever wondered what the twelve means?
            </h3>
            <p className="text-xs text-neutral-300 theme-text-secondary leading-relaxed">
              To be honest, it&apos;s our founder&apos;s birth date. Beyond that, it&apos;s also the universal rhythm of completeness — the months in a year, the hours on a clock, the geometry of a perfect circle. We fuse your video, digital, branding, and photography into a single, unbroken loop of authority.
            </p>
            <p className="text-xs font-bold text-[#D94F3D]">Let&apos;s close your circle.</p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onOpenSayHello}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D94F3D] hover:bg-[#E5604F] text-white text-xs font-bold tracking-wide transition-all shadow-lg shadow-[#D94F3D]/25"
            >
              <span>Say Hello!</span>
              <Icon icon="solar:arrow-right-linear" className="w-4 h-4" />
            </button>

            <a
              href="#cases"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-white/15 theme-border text-xs font-semibold text-white theme-text-primary hover:border-[#D94F3D] transition-colors"
            >
              <span>Explore Our Work</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
