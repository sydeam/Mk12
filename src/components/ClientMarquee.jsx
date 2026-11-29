import React from 'react';
import { CLIENT_SCROLLER_ITEMS } from '../data/markTwelveData';

export default function ClientMarquee() {
  const repeated = [...CLIENT_SCROLLER_ITEMS, ...CLIENT_SCROLLER_ITEMS, ...CLIENT_SCROLLER_ITEMS];

  return (
    <section
      aria-label="Featured Clients and Capabilities"
      className="py-7 border-y border-white/10 theme-border bg-black/30 theme-surface-alt overflow-hidden"
    >
      <div className="flex w-max animate-marquee items-center gap-10">
        {repeated.map((label, idx) => (
          <div key={`${label}-${idx}`} className="flex items-center gap-10 shrink-0">
            <span className="font-display text-xs sm:text-sm font-bold uppercase tracking-[0.22em] text-neutral-300 theme-text-secondary whitespace-nowrap">
              {label}
            </span>
            <span className="w-2 h-2 rounded-full bg-[#D94F3D]" aria-hidden="true" />
          </div>
        ))}
      </div>
    </section>
  );
}
