import React, { useEffect, useRef } from 'react';
import { gsap } from '../lib/gsap';

const CLIENT_CAPABILITIES = [
  { label: 'ked Fruits', tag: 'Client' },
  { label: 'Hyderabad School of Hair & Beauty', tag: 'Client' },
  { label: 'Mark Twelve Originals', tag: 'Studio' },
  { label: 'Brand Documentaries', tag: 'Craft' },
  { label: 'Performance Marketing', tag: 'Growth' },
];

/**
 * ClientCapabilitiesSection — Editorial strip immediately below Hero
 * showcasing core client collaborations and agency capabilities.
 */
export default function ClientCapabilitiesSection() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const items = el.querySelectorAll('[data-cc-item]');

    if (prefersReduced) {
      gsap.set(items, { opacity: 1, y: 0 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        items,
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.75,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="clients-capabilities"
      aria-label="Clients and Capabilities"
      className="relative z-10 w-full bg-[#000000] border-y border-white/10 py-14 md:py-16 px-6 md:px-10"
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between gap-4 mb-8 md:mb-10">
          <div className="flex items-center gap-2.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF4D00]" aria-hidden="true" />
            <span className="font-mono-meta text-[11px] font-semibold uppercase tracking-[0.22em] text-white/60">
              Selected Partners &amp; Capabilities
            </span>
          </div>
          <span className="font-mono-meta text-[11px] uppercase tracking-[0.2em] text-[#FF4D00]/80 hidden sm:inline">
            01 — 05
          </span>
        </div>

        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-y-8 gap-x-6 lg:gap-x-8 items-start">
          {CLIENT_CAPABILITIES.map((item, idx) => (
            <li
              key={item.label}
              data-cc-item
              className="group flex flex-col justify-between pt-4 border-t border-white/15 transition-colors duration-300 hover:border-[#FF4D00]"
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="font-mono-meta text-[10px] uppercase tracking-[0.2em] text-white/45 group-hover:text-[#FF4D00] transition-colors duration-300">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="font-mono-meta text-[10px] uppercase tracking-[0.18em] text-[#FF4D00]/85">
                  {item.tag}
                </span>
              </div>
              <h3 className="font-display text-lg md:text-xl font-normal tracking-tight text-white group-hover:translate-x-1 transition-transform duration-300 leading-snug">
                {item.label}
              </h3>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
