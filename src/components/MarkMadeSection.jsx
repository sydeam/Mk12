import React from 'react';
import { Icon } from '@iconify/react';
import FloatingGallery from './FloatingGallery';
import { PORTFOLIO_MEDIA } from '../data/markTwelveData';

/**
 * MarkMadeSection — Post-Hero "MARK MADE" Portfolio Showcase.
 * Houses the modular FloatingGallery ("ani code") media container ready for
 * images and video reels to be dropped into src/data/markTwelveData.js.
 */
export default function MarkMadeSection() {
  return (
    <section
      id="mark-made"
      className="relative py-8 md:py-12 px-4 sm:px-6 max-w-7xl mx-auto"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 md:mb-8">
        <div>
          <div className="animate-on-scroll inline-flex items-center gap-2.5 mb-3">
            <span className="w-2 h-2 rounded-full bg-[#D94F3D]" aria-hidden="true" />
            <span className="text-xs font-bold uppercase tracking-[0.26em] text-[#D94F3D] font-grotesk">
              Portfolio
            </span>
          </div>

          <h2 className="animate-on-scroll delay-100 font-display text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white theme-text-primary">
            MARK MADE
          </h2>
          <p className="animate-on-scroll delay-200 text-sm sm:text-base text-neutral-300 theme-text-secondary mt-2.5 font-light">
            Take a look at what we&apos;ve been creating.
          </p>
        </div>

        <div className="animate-on-scroll delay-200 flex items-center gap-3 text-xs text-neutral-400 theme-text-muted font-grotesk">
          <Icon icon="solar:gallery-wide-linear" className="w-4 h-4 text-[#D94F3D]" />
          <span>Click any frame to focus • Modular photo &amp; video canvas</span>
        </div>
      </div>

      {/* Modular "ani code" FloatingGallery Media Container */}
      <div className="animate-on-scroll delay-300 relative rounded-3xl border border-white/10 theme-border bg-[#0E0E12]/90 theme-surface overflow-hidden shadow-2xl">
        {/* Top Container Bar */}
        <div className="flex items-center justify-between px-5 sm:px-7 py-3.5 border-b border-white/10 theme-border bg-black/30 theme-surface-alt">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-neutral-300 theme-text-secondary font-grotesk">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#D94F3D]" />
            <span>Portfolio Showcase</span>
          </div>
          <span className="text-[11px] font-mono text-neutral-500">
            {PORTFOLIO_MEDIA.length} Modular Slots · Image / Video Ready
          </span>
        </div>

        {/* Floating Physics Canvas — reduced height to fit 100vh */}
        <div className="relative w-full h-[360px] sm:h-[440px] md:h-[500px]">
          <FloatingGallery
            items={PORTFOLIO_MEDIA}
            background="transparent"
            cardWidth={220}
            cardHeight={280}
            rounded={16}
            speed={46}
            fade={16}
          />
        </div>
      </div>
    </section>
  );
}
