import React, { useEffect, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * Hero — MARK TWELVE 3D Editorial Hero
 */
export default function Hero({ onOpenSayHello }) {
  const sectionRef = useRef(null);
  const badgeRef = useRef(null);
  const headingRef = useRef(null);
  const bodyRef = useRef(null);
  const ctaGroupRef = useRef(null);
  const glowRef = useRef(null);
  const ctaRef = useRef(null);

  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [canHover, setCanHover] = useState(false);

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const hoverQuery = window.matchMedia('(hover: hover) and (pointer: fine)');

    setPrefersReducedMotion(motionQuery.matches);
    setCanHover(hoverQuery.matches);

    const onMotionChange = (e) => setPrefersReducedMotion(e.matches);
    const onHoverChange = (e) => setCanHover(e.matches);
    motionQuery.addEventListener('change', onMotionChange);
    hoverQuery.addEventListener('change', onHoverChange);
    return () => {
      motionQuery.removeEventListener('change', onMotionChange);
      hoverQuery.removeEventListener('change', onHoverChange);
    };
  }, []);

  useEffect(() => {
    const items = [badgeRef, headingRef, bodyRef, ctaGroupRef]
      .map((r) => r.current)
      .filter(Boolean);

    if (prefersReducedMotion) {
      gsap.set(items, { opacity: 1, y: 0, filter: 'blur(0px)' });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.from(items, {
        opacity: 0,
        y: 28,
        filter: 'blur(8px)',
        duration: 0.9,
        stagger: 0.12,
        ease: 'expo.out',
      });

      const scrollerEl = document.getElementById('landing-view') || window;
      gsap.to(headingRef.current, {
        yPercent: -6,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          scroller: scrollerEl,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (prefersReducedMotion || !canHover) return;
    const section = sectionRef.current;
    const glow = glowRef.current;
    const cta = ctaRef.current;
    if (!section) return;

    const handleMove = (e) => {
      const rect = section.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      if (glow) {
        gsap.to(glow, { x, y, duration: 0.55, ease: 'power3.out' });
      }

      if (cta) {
        const ctaRect = cta.getBoundingClientRect();
        const cx = ctaRect.left + ctaRect.width / 2 - rect.left;
        const cy = ctaRect.top + ctaRect.height / 2 - rect.top;
        const dist = Math.hypot(x - cx, y - cy);
        if (dist < 160) {
          const dx = Math.max(-8, Math.min(8, (x - cx) * 0.06));
          const dy = Math.max(-8, Math.min(8, (y - cy) * 0.06));
          gsap.to(cta, { x: dx, y: dy, duration: 0.28, ease: 'power2.out' });
        } else {
          gsap.to(cta, { x: 0, y: 0, duration: 0.35, ease: 'power2.out' });
        }
      }
    };

    const handleLeave = () => {
      if (cta) gsap.to(cta, { x: 0, y: 0, duration: 0.35, ease: 'power2.out' });
    };

    section.addEventListener('mousemove', handleMove);
    section.addEventListener('mouseleave', handleLeave);
    return () => {
      section.removeEventListener('mousemove', handleMove);
      section.removeEventListener('mouseleave', handleLeave);
    };
  }, [prefersReducedMotion, canHover]);

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative min-h-[86vh] flex flex-col items-center justify-center pt-28 pb-16 px-6 max-w-5xl mx-auto text-center overflow-hidden"
    >
      {canHover && !prefersReducedMotion && (
        <div
          ref={glowRef}
          aria-hidden="true"
          className="pointer-events-none absolute -z-10 w-[460px] h-[460px] rounded-full opacity-15 blur-[110px]"
          style={{
            background:
              'radial-gradient(circle, rgba(217,79,61,0.28) 0%, rgba(178,56,40,0.1) 45%, transparent 72%)',
            left: 0,
            top: 0,
            transform: 'translate(-50%, -50%)',
          }}
        />
      )}

      {/* Kicker Tag */}
      <div
        ref={badgeRef}
        className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border border-white/15 theme-border bg-white/5 theme-surface backdrop-blur-md mb-6"
      >
        <span className="w-2 h-2 rounded-full bg-[#D94F3D] animate-pulse" aria-hidden="true" />
        <span className="text-[11px] font-semibold tracking-[0.2em] uppercase text-neutral-200 theme-text-secondary font-grotesk">
          MARK TWELVE — Creative Marketing Agency
        </span>
      </div>

      {/* Bold Headline */}
      <h1
        ref={headingRef}
        className="font-display text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight max-w-4xl mx-auto leading-[1.06] mb-5 text-white theme-text-primary"
      >
        Let&apos;s make some{' '}
        <span className="text-[#D94F3D]">noise</span> about it.
      </h1>

      {/* Body Copy */}
      <p
        ref={bodyRef}
        className="text-base md:text-lg text-neutral-300 theme-text-secondary max-w-xl mx-auto font-light leading-relaxed mb-9"
      >
        From building your brand to creating content and getting people through your doors,
        we help you make your business harder to miss.
      </p>

      {/* CTAs */}
      <div ref={ctaGroupRef} className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto">
        <button
          ref={ctaRef}
          type="button"
          onClick={onOpenSayHello}
          className="group relative inline-flex items-center justify-center gap-3 px-9 py-4 rounded-2xl bg-[#D94F3D] hover:bg-[#E5604F] text-white text-base font-bold tracking-wide transition-all duration-300 shadow-xl shadow-[#D94F3D]/30 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D94F3D] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0C] w-full sm:w-auto"
        >
          <span>Let&apos;s Talk</span>
          <Icon
            icon="solar:arrow-right-linear"
            aria-hidden="true"
            className="w-5 h-5 transition-transform group-hover:translate-x-1"
          />
        </button>

        <a
          href="#mark-made"
          className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl border border-white/15 theme-border bg-white/5 theme-surface text-white theme-text-primary hover:border-[#D94F3D]/60 text-sm font-semibold tracking-wide transition-all duration-200 w-full sm:w-auto"
        >
          <span>Literally, Skip to Work</span>
          <Icon icon="solar:arrow-down-linear" aria-hidden="true" className="w-4 h-4 text-[#D94F3D]" />
        </a>
      </div>

      {/* Scroll Cue */}
      {!prefersReducedMotion && (
        <div
          aria-hidden="true"
          className="hidden md:flex flex-col items-center gap-2 mt-16 opacity-60"
        >
          <span className="text-[10px] uppercase tracking-[0.24em] text-neutral-400 theme-text-muted font-grotesk">
            Scroll
          </span>
          <span className="w-px h-8 bg-gradient-to-b from-[#D94F3D] to-transparent animate-pulse" />
        </div>
      )}
    </section>
  );
}
