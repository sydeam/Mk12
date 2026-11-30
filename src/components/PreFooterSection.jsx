import React, { useEffect, useRef } from 'react';
import { Icon } from '@iconify/react';
import { motion } from 'motion/react';
import { gsap, ScrollTrigger } from '../lib/gsap';
import { DUR, EASE } from '../lib/motion';

const TWELVE_CHARS = ['T', 'W', 'E', 'L', 'V', 'E'];

/**
 * PreFooterSection — Founder Story + Animated "MARK TWELVE" Typography.
 * "MARK" renders in #FF4D00; "TWELVE" types character-by-character on ScrollTrigger enter.
 */
export default function PreFooterSection({ onOpenSayHello }) {
  const sectionRef = useRef(null);
  const markBlockRef = useRef(null);
  const headingRef = useRef(null);
  const twelveCharsRef = useRef([]);
  const cursorRef = useRef(null);
  const underlinePathRef = useRef(null);

  /* ── Responsive font fit ── */
  useEffect(() => {
    const markBlock = markBlockRef.current;
    const heading = headingRef.current;
    if (!markBlock || !heading) return;

    const fitHeading = () => {
      const available = markBlock.clientWidth;
      if (!available) return;
      heading.style.fontSize = '';
      const natural = parseFloat(getComputedStyle(heading).fontSize) || 64;
      heading.style.fontSize = `${Math.min(82, Math.max(20, Math.floor((available * 0.94) / 8.8)))}px`;
      const sw = heading.scrollWidth;
      if (sw > available && sw > 0) {
        heading.style.fontSize = `${Math.max(16, Math.floor(natural * (available / sw) * 0.96))}px`;
      }
    };

    fitHeading();
    const ro = new ResizeObserver(() => {
      fitHeading();
      ScrollTrigger.refresh();
    });
    ro.observe(markBlock);
    document.fonts?.ready?.then(() => {
      fitHeading();
      ScrollTrigger.refresh();
    });
    return () => ro.disconnect();
  }, []);

  /* ── Letter-by-letter TWELVE typing reveal on ScrollTrigger ── */
  useEffect(() => {
    const section = sectionRef.current;
    const markBlock = markBlockRef.current;
    const underlinePath = underlinePathRef.current;
    const cursorEl = cursorRef.current;
    if (!section || !markBlock) return;

    const charEls = twelveCharsRef.current.filter(Boolean);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let underlineLen = 420;
    if (underlinePath) {
      underlineLen = underlinePath.getTotalLength() || 420;
      underlinePath.style.strokeDasharray = `${underlineLen}`;
      underlinePath.style.strokeDashoffset = `${underlineLen}`;
    }

    if (reduced) {
      gsap.set(charEls, { opacity: 1 });
      if (cursorEl) gsap.set(cursorEl, { opacity: 0, display: 'none' });
      if (underlinePath) underlinePath.style.strokeDashoffset = '0';
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true });

      // Crisp character-step typing reveal: T -> W -> E -> L -> V -> E
      charEls.forEach((charEl, idx) => {
        tl.to(
          charEl,
          {
            opacity: 1,
            duration: 0.08,
            ease: 'steps(1)',
          },
          idx * 0.11
        );
      });

      if (underlinePath) {
        tl.to(
          underlinePath,
          {
            strokeDashoffset: 0,
            duration: 0.65,
            ease: 'power2.out',
          },
          0.15
        );
      }

      if (cursorEl) {
        tl.to(
          cursorEl,
          {
            opacity: 0,
            duration: 0.35,
            repeat: 3,
            yoyo: true,
            ease: 'steps(1)',
          },
          charEls.length * 0.11
        ).set(cursorEl, { opacity: 0 });
      }

      const resetTyping = () => {
        tl.pause(0);
        gsap.set(charEls, { opacity: 0 });
        if (cursorEl) gsap.set(cursorEl, { opacity: 1 });
        if (underlinePath) underlinePath.style.strokeDashoffset = `${underlineLen}`;
      };

      const playTyping = () => {
        resetTyping();
        tl.restart();
      };

      resetTyping();

      ScrollTrigger.create({
        trigger: markBlock,
        start: 'top 85%',
        end: 'bottom 15%',
        invalidateOnRefresh: true,
        onEnter: playTyping,
        onEnterBack: playTyping,
        onLeaveBack: resetTyping,
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="story"
      ref={sectionRef}
      className="relative py-8 sm:py-10 px-6 max-w-6xl mx-auto
                 min-h-[calc(100vh-5.5rem)] flex flex-col justify-center bg-transparent"
    >
      {/* Animated MARK TWELVE Typography */}
      <div
        id="pre-footer-mark"
        ref={markBlockRef}
        className="border-t border-b border-fg/[0.12] py-4 sm:py-6 mb-6 sm:mb-8 relative z-10"
      >
        <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.24em] text-accent-text font-mono-meta mb-3">
          <span>The Geometry of Completeness</span>
          <span>12 · Unbroken Loop</span>
        </div>

        <h2
          ref={headingRef}
          className="font-display whitespace-nowrap select-none flex items-center justify-center gap-[0.26em] w-full"
        >
          <span className="sr-only">MARK TWELVE</span>
          <span aria-hidden="true" style={{ color: '#FF4D00' }}>
            MARK
          </span>
          <span aria-hidden="true" className="inline-flex items-baseline text-fg">
            {TWELVE_CHARS.map((char, idx) => (
              <span
                key={`twelve-${idx}`}
                ref={(el) => {
                  twelveCharsRef.current[idx] = el;
                }}
                className="inline-block"
              >
                {char}
              </span>
            ))}
            <span
              ref={cursorRef}
              aria-hidden="true"
              className="inline-block w-[0.09em] h-[0.78em] ml-[0.08em] align-baseline"
              style={{ backgroundColor: '#FF4D00' }}
            />
          </span>
        </h2>

        {/* Accent scribble underline */}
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
