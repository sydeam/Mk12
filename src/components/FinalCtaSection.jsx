import React from 'react';

export default function FinalCtaSection({ onOpenSayHello }) {
  return (
    <section id="final-cta" aria-labelledby="closing-title" className="mx-auto max-w-6xl px-6 pb-20 pt-12 text-center md:pb-28">
      <div className="flex flex-col items-center border-t border-fg/15 pt-16 md:pt-24">
        <h2 id="closing-title" className="font-display text-4xl leading-tight sm:text-5xl lg:text-7xl">
          Still scrolling? <span aria-hidden="true" className="text-[.64em] align-middle">🤔</span>
        </h2>
        <p className="mt-5 text-lg font-semibold md:text-xl">
          We like the interest. <span className="text-accent" aria-hidden="true">♥</span>
        </p>
        <p className="mt-2 max-w-xl text-base leading-relaxed text-muted md:text-lg">
          But imagine what we could&apos;ve discussed about your <br />business by now.
        </p>

        <button
          type="button"
          onClick={onOpenSayHello}
          className="group mt-8 inline-flex items-center gap-4 rounded-full bg-accent py-2 pl-6 pr-2 text-sm font-bold text-on-accent transition-colors hover:bg-accent/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-main"
        >
          Let&apos;s Talk Business
          <span aria-hidden="true" className="grid h-8 w-8 place-items-center rounded-full bg-black text-lg text-white motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5">
            ↗
          </span>
        </button>
        <p className="mt-6 max-w-md text-pretty font-mono-meta text-xs leading-relaxed text-muted">
          (P.S. We speak Telugu and English. Hindi bhi thoda thoda. Please adjust. <span aria-hidden="true">😅</span>)
        </p>
      </div>
    </section>
  );
}
