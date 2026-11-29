import React from 'react';
import { Icon } from '@iconify/react';
import { PROCESS_STEPS } from '../data/markTwelveData';

export default function ProcessSection({ onOpenSayHello }) {
  return (
    <section id="process" className="py-24 px-6 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
        <div className="max-w-2xl">
          <span className="animate-on-scroll text-xs font-bold uppercase tracking-[0.25em] text-[#D94F3D] font-grotesk">
            Our Rhythm
          </span>
          <h2 className="animate-on-scroll delay-100 font-display text-2xl sm:text-4xl font-extrabold text-white theme-text-primary mt-2.5 leading-tight">
            How It Looks When We Work Together.
          </h2>
          <p className="animate-on-scroll delay-200 text-neutral-300 theme-text-secondary mt-2.5 text-sm sm:text-base font-light leading-relaxed">
            Every service has a different approach, but we never execute blindly — we keep everything aligned and build together.
          </p>
        </div>

        <div className="animate-on-scroll delay-200 shrink-0">
          <button
            type="button"
            onClick={onOpenSayHello}
            className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-[#D94F3D] hover:bg-[#E5604F] text-white text-sm font-bold tracking-wide transition-all shadow-lg shadow-[#D94F3D]/25"
          >
            <span>Say Hello!</span>
            <Icon icon="solar:arrow-right-linear" className="w-4 h-4" />
          </button>
          <p className="text-[11px] text-neutral-400 theme-text-muted mt-1.5 text-center font-grotesk">
            (Or &ldquo;hai.&rdquo; We speak both.)
          </p>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-6">
        {PROCESS_STEPS.map((step, i) => (
          <div
            key={step.num}
            className={`animate-on-scroll delay-${Math.min((i + 1) * 100, 400)} rounded-3xl border border-white/10 theme-border bg-white/[0.03] theme-surface p-7 sm:p-8 hover:border-[#D94F3D]/45 transition-colors`}
          >
            <div className="flex items-center justify-between mb-4">
              <span className="font-display text-3xl font-extrabold text-[#D94F3D]">{step.num}</span>
              <span className="w-8 h-px bg-white/15 theme-border" aria-hidden="true" />
            </div>
            <h3 className="font-display text-xl font-bold text-white theme-text-primary mb-2">
              {step.title}
            </h3>
            <p className="text-sm text-neutral-300 theme-text-secondary leading-relaxed">
              {step.body}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
