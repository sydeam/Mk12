import React, { useState } from 'react';
import { Icon } from '@iconify/react';
import { SELECTED_CASES } from '../data/markTwelveData';

export default function CasesSection({ onOpenSayHello }) {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section id="cases" className="py-24 px-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
        <div>
          <span className="animate-on-scroll text-xs font-bold uppercase tracking-[0.25em] text-[#D94F3D] font-grotesk">
            Selected Cases
          </span>
          <h2 className="animate-on-scroll delay-100 font-display text-2xl sm:text-4xl font-extrabold text-white theme-text-primary mt-2.5">
            Brands We&apos;ve Moved.
          </h2>
        </div>

        <a
          href="#mark-made"
          className="animate-on-scroll delay-200 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#D94F3D] hover:underline"
        >
          <span>View Portfolio Reels</span>
          <Icon icon="solar:arrow-right-up-linear" className="w-4 h-4" />
        </a>
      </div>

      <div className="border-t border-white/10 theme-border">
        {SELECTED_CASES.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={item.client}
              className="border-b border-white/10 theme-border transition-colors hover:bg-white/[0.02]"
            >
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                aria-expanded={isOpen}
                className="w-full py-7 px-2 grid grid-cols-1 md:grid-cols-12 gap-4 items-center text-left"
              >
                <div className="md:col-span-5">
                  <h3 className="font-display text-lg sm:text-xl font-bold text-white theme-text-primary">
                    {item.client}
                  </h3>
                </div>

                <div className="md:col-span-4">
                  <span className="block text-[11px] uppercase tracking-wider text-neutral-500">
                    What we do
                  </span>
                  <span className="text-sm font-medium text-neutral-200 theme-text-secondary">
                    {item.scope}
                  </span>
                </div>

                <div className="md:col-span-2">
                  <span className="block text-[11px] uppercase tracking-wider text-neutral-500">
                    Category
                  </span>
                  <span className="text-sm text-neutral-300 theme-text-secondary">
                    {item.category}
                  </span>
                </div>

                <div className="md:col-span-1 flex md:justify-end">
                  <span
                    className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all ${
                      isOpen
                        ? 'border-[#D94F3D] bg-[#D94F3D] text-white rotate-180'
                        : 'border-white/20 theme-border text-neutral-300 theme-text-primary'
                    }`}
                  >
                    <Icon icon="solar:alt-arrow-down-linear" className="w-4 h-4" />
                  </span>
                </div>
              </button>

              {isOpen && (
                <div className="px-2 pb-7 grid md:grid-cols-12 gap-4 items-center">
                  <div className="md:col-span-9 text-sm text-neutral-300 theme-text-secondary leading-relaxed">
                    {item.summary}
                  </div>
                  <div className="md:col-span-3 flex md:justify-end">
                    <button
                      type="button"
                      onClick={onOpenSayHello}
                      className="text-xs font-bold uppercase tracking-[0.18em] text-[#D94F3D] hover:underline inline-flex items-center gap-1.5"
                    >
                      <span>Start a similar project</span>
                      <Icon icon="solar:arrow-right-linear" className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
