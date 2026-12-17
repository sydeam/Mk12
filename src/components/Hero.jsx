import React from 'react';
import { Icon } from '@iconify/react';

export const heroActionClass = 'inline-flex w-full items-center justify-center gap-3 rounded-full bg-accent px-8 py-4 text-base font-bold text-on-accent transition-colors hover:bg-accent/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-main sm:w-auto';

export function Hero({ id, kicker, title, description, children }) {
  const titleId = `${id}-title`;

  return (
    <section
      id={id}
      aria-labelledby={titleId}
      className="relative mx-auto flex min-h-[calc(100svh-3.5rem)] w-full max-w-5xl flex-1 flex-col items-center justify-center px-6 pb-12 pt-28 text-center md:min-h-[calc(100svh-4rem)]"
    >
      <p className="hero-kicker">{kicker}</p>
      <h1 id={titleId} className="font-display hero-title max-w-4xl text-fg">{title}</h1>
      <div className="hero-copy mb-9 w-full max-w-4xl space-y-3 font-normal text-fg">{description}</div>
      <div className="flex w-full flex-col items-center justify-center gap-4 sm:w-auto sm:flex-row">
        {children}
      </div>
    </section>
  );
}

export default function HomeHero({ onOpenSayHello }) {
  return (
    <Hero
      id="home"
      kicker="So, you have a business. What's next?"
      title={<>Let&apos;s Make Some <span className="text-accent-text">Noise</span> About It.</>}
      description={
        <p>
          From building your brand to creating content and getting people through your doors,{' '}
          <strong className="font-semibold lg:block">we help you make your business harder to miss.</strong>
        </p>
      }
    >
      <button type="button" onClick={onOpenSayHello} className={heroActionClass}>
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
    </Hero>
  );
}
