import React, { useEffect, useRef } from 'react';
import { Icon } from '@iconify/react';
import { gsap } from '../lib/gsap';

export default function Footer({ onOpenSayHello }) {
  const currentYear = new Date().getFullYear();
  const footerRef = useRef(null);
  const logoRef = useRef(null);

  useEffect(() => {
    const footerEl = footerRef.current;
    const logoEl = logoRef.current;
    if (!footerEl || !logoEl) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      gsap.set(logoEl, { x: 0, opacity: 1 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.set(logoEl, { x: -120, opacity: 0 });

      const playLogoIn = () => {
        gsap.killTweensOf(logoEl);
        gsap.fromTo(
          logoEl,
          { x: -120, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.85,
            ease: 'power3.out',
            overwrite: 'auto',
          }
        );
      };

      const resetLogo = () => {
        gsap.killTweensOf(logoEl);
        gsap.set(logoEl, { x: -120, opacity: 0 });
      };

      gsap.timeline({
        scrollTrigger: {
          trigger: footerEl,
          start: 'top 98%',
          end: 'bottom top',
          invalidateOnRefresh: true,
          onEnter: playLogoIn,
          onEnterBack: playLogoIn,
          onLeaveBack: resetLogo,
        },
      });
    }, footerRef);

    return () => ctx.revert();
  }, []);

  return (
    <footer
      ref={footerRef}
      style={{ background: 'transparent' }}
      className="relative z-10 bg-transparent border-t border-fg/[0.12] pt-12 pb-28 px-6 overflow-hidden transition-colors duration-300"
    >
      <div className="max-w-7xl mx-auto flex flex-col items-center gap-8">
        {/* Centered Brand Logotype + Tagline with Leftward Comeback Animation */}
        <div
          ref={logoRef}
          className="flex flex-col items-center text-center space-y-2.5"
        >
          <div className="flex items-center justify-center gap-3">
            <img
              src={`${import.meta.env.BASE_URL}mark-twelve-scribble.png`}
              alt="MARK TWELVE"
              className="h-8 w-auto object-contain"
            />
            <span className="font-display text-fg text-xl sm:text-2xl tracking-[-0.04em] uppercase">
              MARK TWELVE
            </span>
          </div>
          <p className="text-xs text-muted tracking-wider font-mono-meta">
            Video Production · Digital Marketing · Branding · Photography
          </p>
        </div>

        {/* Navigation Links + Socials + Copyright */}
        <div className="w-full flex flex-col md:flex-row items-center justify-between gap-6 pt-4 border-t border-fg/[0.08]">
          <div className="flex flex-wrap items-center justify-center gap-6 text-xs font-medium text-fg/80">
            <a href="#mark-made" className="hover:text-accent-text transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded">Work</a>
            <a href="#craft" className="hover:text-accent-text transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded">Craft</a>
            <a href="#cases" className="hover:text-accent-text transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded">Cases</a>
            <a href="#story" className="hover:text-accent-text transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded">Story</a>
            <button
              type="button"
              onClick={onOpenSayHello}
              className="text-accent-text font-bold hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
            >
              Say Hello
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="flex items-center gap-3">
              <a
                href="https://wa.me/910000000000?text=Hai%20Mark%20Twelve!"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp Mark Twelve"
                className="p-2 rounded-full border border-fg/[0.12] text-fg/80 hover:text-accent-text hover:border-accent transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <Icon icon="ic:baseline-whatsapp" className="w-5 h-5" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram Mark Twelve"
                className="p-2 rounded-full border border-fg/[0.12] text-fg/80 hover:text-accent-text hover:border-accent transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <Icon icon="mdi:instagram" className="w-5 h-5" />
              </a>
            </div>

            <div className="text-xs text-muted font-mono-meta text-center">
              &copy; {currentYear} MARK TWELVE. All rights reserved.
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
