import React from 'react';
import { Icon } from '@iconify/react';
import MagneticCard from './MagneticCard';
import { SERVICES_LIST } from '../data/markTwelveData';

export default function ServicesSection({ onOpenSayHello }) {
  return (
    <section id="craft" className="py-24 px-6 max-w-7xl mx-auto">
      <div className="max-w-3xl mb-14">
        <span className="animate-on-scroll text-xs font-bold uppercase tracking-[0.25em] text-[#D94F3D] font-grotesk">
          Craft &amp; Capabilities
        </span>
        <h2 className="animate-on-scroll delay-100 font-display text-2xl sm:text-4xl font-extrabold text-white theme-text-primary mt-2.5 leading-tight">
          How We Help You Leave Your Mark.
        </h2>
        <p className="animate-on-scroll delay-200 text-neutral-300 theme-text-secondary mt-3 text-sm sm:text-base font-light leading-relaxed">
          We don&apos;t do pre-packaged boxes. What we build depends entirely on your current goals and where your story needs to go.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {SERVICES_LIST.map((service, idx) => (
          <MagneticCard
            key={service.id}
            featured={service.featured}
            className={`animate-on-scroll delay-${Math.min((idx + 1) * 100, 400)} rounded-3xl p-7 border transition-all duration-300 ${
              service.featured
                ? 'bg-gradient-to-b from-[#D94F3D]/18 via-[#141418] to-[#0A0A0C] border-[#D94F3D]/45 shadow-[0_0_45px_rgba(217,79,61,0.16)]'
                : 'bg-white/[0.04] theme-surface border-white/10 theme-border hover:border-[#D94F3D]/40'
            }`}
          >
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#D94F3D] font-grotesk">
                {service.tag}
              </span>
              <h3 className="font-display text-xl font-bold text-white theme-text-primary mt-2 mb-2">
                {service.title}
              </h3>
              <p className="text-xs font-medium text-neutral-200 theme-text-secondary mb-3">
                {service.subtitle}
              </p>
              <p className="text-xs text-neutral-400 theme-text-muted leading-relaxed mb-6">
                {service.description}
              </p>

              <ul className="space-y-2.5 mb-7 border-t border-white/10 theme-border pt-5">
                {service.deliverables.map((item) => (
                  <li key={item} className="flex items-center gap-2 text-xs text-neutral-200 theme-text-secondary">
                    <Icon icon="solar:check-circle-linear" className="w-4 h-4 text-[#D94F3D] shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={onOpenSayHello}
              className={`w-full py-3 rounded-xl font-semibold text-xs uppercase tracking-[0.16em] transition-colors ${
                service.featured
                  ? 'bg-[#D94F3D] hover:bg-[#E5604F] text-white'
                  : 'bg-white/10 theme-surface-alt hover:bg-[#D94F3D] text-white theme-text-primary hover:text-white border border-white/10 theme-border'
              }`}
            >
              Build This Mark
            </button>
          </MagneticCard>
        ))}
      </div>
    </section>
  );
}
