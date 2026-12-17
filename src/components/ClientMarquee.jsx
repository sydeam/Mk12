import React from 'react';
import { CLIENT_SCROLLER_ITEMS } from '../data/markTwelveData';

export default function ClientMarquee() {
  return (
    <section
      aria-label="Featured Clients"
      className="shrink-0 py-5 md:py-6 border-y border-fg/[0.12] bg-transparent overflow-hidden motion-reduce:overflow-x-auto"
    >
      <div className="flex w-max animate-marquee">
        {[0, 1].map(copy => (
          <ul key={copy} aria-hidden={copy === 1 || undefined} className={`flex shrink-0 items-center gap-10 pr-10 ${copy === 1 ? 'motion-reduce:hidden' : ''}`}>
            {CLIENT_SCROLLER_ITEMS.map(label => (
              <li key={label} className="flex items-center gap-10 shrink-0">
                <span className="font-display text-xs sm:text-sm text-fg/80 whitespace-nowrap">
                  {label}
                </span>
                <span className="w-2 h-2 rounded-full bg-accent" aria-hidden="true" />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}
