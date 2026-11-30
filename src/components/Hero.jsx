import React, { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import SpecularButton from './reactbits/SpecularButton';

/**
 * Hero — MARK TWELVE Editorial Hero
 * Intro timeline is owned by src/lib/intro.js (triggered via trigger-blob-reveal).
 */
export default function Hero({ onOpenSayHello }) {
  const [isLight, setIsLight] = useState(() =>
    typeof document !== 'undefined'
      ? document.documentElement.getAttribute('data-theme') === 'light'
      : false
  );

  useEffect(() => {
    const update = () => {
      setIsLight(document.documentElement.getAttribute('data-theme') === 'light');
    };
    update();
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="home"
      className="relative min-h-[86vh] flex flex-col items-center justify-center pt-28 pb-16 px-6 max-w-5xl mx-auto text-center overflow-hidden"
    >
      <div
        data-hero-content
        className="hero-pending relative z-10 flex flex-col items-center w-full"
      >
        {/* Kicker Tag */}
        <div
          data-hero-accent
          className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border border-fg/15 bg-surface/80 backdrop-blur-md mb-6"
        >
          <span className="w-2 h-2 rounded-full bg-accent" aria-hidden="true" />
          <span className="font-mono-meta text-[11px] font-bold tracking-[0.2em] uppercase text-fg/85">
            MARK TWELVE — Creative Marketing Agency
          </span>
        </div>

        {/* Bold Headline */}
        <div data-hero-headline-wrap className="w-full">
          <h1
            data-hero-headline
            className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl max-w-4xl mx-auto mb-5 text-fg"
          >
            Let&apos;s make some{' '}
            <span className="text-accent">noise</span> about it.
          </h1>
        </div>

        {/* Body Copy */}
        <p
          data-hero-subcopy
          className="text-base md:text-lg text-fg max-w-xl mx-auto font-semibold leading-relaxed mb-9"
        >
          From building your brand to creating content and getting people through your doors,
          we help you make your business harder to miss.
        </p>

        {/* CTAs */}
        <div
          data-hero-accent
          className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto"
        >
          <SpecularButton
            size="lg"
            radius={18}
            tint={isLight ? 'rgb(241, 240, 237)' : 'rgb(23, 23, 23)'}
            tintOpacity={0.85}
            textColor={isLight ? '#000000' : '#ffffff'}
            lineColor="rgb(var(--c-accent))"
            baseColor={isLight ? '#a3a3a3' : '#525252'}
            intensity={1}
            idleIntensity={0.35}
            shineSize={10}
            shineFade={34}
            thickness={1.2}
            glow={1}
            followMouse
            proximity={250}
            onClick={onOpenSayHello}
            className="font-nav text-base font-semibold tracking-wide w-full sm:w-auto"
          >
            <span>Let&apos;s Talk</span>
            <Icon icon="solar:arrow-right-linear" aria-hidden="true" className="w-5 h-5 text-accent" />
          </SpecularButton>

          <a
            href="#mark-made"
            className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl border border-fg/15 bg-surface text-fg hover:border-accent text-sm font-semibold tracking-wide transition-colors duration-300 w-full sm:w-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <span>Literally, Skip to Work</span>
            <Icon icon="solar:arrow-down-linear" aria-hidden="true" className="w-4 h-4 text-accent" />
          </a>
        </div>

        {/* Scroll Cue */}
        <div
          data-hero-accent
          aria-hidden="true"
          className="hidden md:flex flex-col items-center gap-2 mt-16 opacity-60"
        >
          <span className="font-mono-meta text-[10px] uppercase tracking-[0.24em] text-muted">
            Scroll
          </span>
          <span className="w-px h-8 bg-gradient-to-b from-accent to-transparent" />
        </div>
      </div>
    </section>
  );
}
