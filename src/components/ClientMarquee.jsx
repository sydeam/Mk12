import React from 'react';
import { CLIENT_SCROLLER_ITEMS } from '../data/markTwelveData';

export default function ClientMarquee() {
  const repeated = [...CLIENT_SCROLLER_ITEMS, ...CLIENT_SCROLLER_ITEMS, ...CLIENT_SCROLLER_ITEMS];

  return (
    <section
      aria-label="Featured Clients and Capabilities"
      className="py-5 md:py-6 mb-10 md:mb-14 border-y border-fg/[0.12] bg-transparent overflow-hidden"
    >
      <div className="flex w-max animate-marquee items-center gap-10">
        {repeated.map((label, idx) => (
          <div key={`${label}-${idx}`} className="flex items-center gap-10 shrink-0">
            <span className="font-display text-xs sm:text-sm text-fg/80 whitespace-nowrap">
              {label}
            </span>
            <span className="w-2 h-2 rounded-full bg-accent" aria-hidden="true" />
          </div>
        ))}
      </div>
    </section>
  );
}
