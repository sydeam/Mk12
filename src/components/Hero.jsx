import React from 'react';
import { Icon } from '@iconify/react';
export default function Hero({ onOpenSayHello }) {
  return (
    <section
      id="home"
      className="relative flex-1 w-full flex flex-col items-center justify-center pt-28 pb-12 px-6 max-w-5xl mx-auto text-center overflow-hidden"
    >
      <div className="relative z-10 flex flex-col items-center w-full">
        <p className="hero-kicker">
          So, you have a business. What&apos;s next?
        </p>

        <h1 className="font-display hero-title max-w-4xl text-fg">
          Let&apos;s Make Some <span className="text-accent-text">Noise</span> About It.
        </h1>

        <p className="hero-copy mb-9 mx-auto max-w-4xl font-normal text-fg">
          From building your brand to creating content and getting people through your doors,{' '}
          <strong className="font-semibold lg:block">we help you make your business harder to miss.</strong>
        </p>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto">
          <button
            type="button"
            onClick={onOpenSayHello}
            className="inline-flex w-full items-center justify-center gap-3 rounded-full bg-accent px-8 py-4 text-base font-bold text-on-accent transition-colors hover:bg-accent/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-main sm:w-auto"
          >
            <span>Let&apos;s Talk</span>
            <Icon icon="solar:arrow-right-linear" aria-hidden="true" className="w-5 h-5" />
          </button>

          <a
            href="#mark-made"
            className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl border border-fg/15 bg-surface text-fg hover:border-accent text-sm font-semibold tracking-wide transition-colors duration-300 w-full sm:w-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <span>Literally, Skip to Work</span>
            <Icon icon="solar:arrow-down-linear" aria-hidden="true" className="w-4 h-4 text-accent" />
          </a>
        </div>
      </div>
    </section>
  );
}
