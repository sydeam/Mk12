import React from 'react';
import Lanyard from './reactbits/Lanyard';

const BASE = import.meta.env.BASE_URL;

const LEADERSHIP_PROFILES = [
  {
    id: 'founder',
    designation: 'FOUNDER',
    name: 'Satya Gayathri',
    frontImage: `${BASE}founder/card-front.png`,
    backImage: `${BASE}founder/card-back.png`,
    strapImage: `${BASE}founder/band.png`,
    strapColor: '#111111',
  },
  {
    id: 'co-founder',
    designation: 'CO-FOUNDER',
    name: 'Co-Founder (Asset & Name Pending)',
    frontImage: `${BASE}co-founder/card-front.png`,
    backImage: `${BASE}co-founder/card-back.png`,
    strapImage: `${BASE}co-founder/band.png`,
    strapColor: '#1a1a1d',
  },
];

/**
 * LeadershipSection — Dual interactive 3D Lanyard cards for Founder & Co-Founder.
 * Each Lanyard runs inside its own isolated 600px wrapper and WebGL canvas.
 */
export default function LeadershipSection() {
  return (
    <section
      id="leadership"
      aria-label="Leadership"
      className="relative z-10 py-16 md:py-24 px-6 max-w-6xl mx-auto"
    >
      <div className="mb-10 md:mb-14 flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-fg/[0.12] pb-6">
        <div>
          <div className="inline-flex items-center gap-2.5 mb-3">
            <span className="w-2 h-2 rounded-full bg-[#FF4D00]" aria-hidden="true" />
            <span className="font-mono-meta text-[11px] font-bold uppercase tracking-[0.24em] text-[#FF4D00]">
              Leadership
            </span>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl text-fg tracking-tight">
            THE PEOPLE BEHIND <span className="text-[#FF4D00]">MARK TWELVE.</span>
          </h2>
        </div>

        <p className="font-mono-meta text-xs uppercase tracking-[0.18em] text-muted">
          Drag or click each badge to flip
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-14 items-start">
        {LEADERSHIP_PROFILES.map((person) => (
          <div key={person.id} className="flex flex-col">
            <div
              style={{ width: '100%', height: '600px' }}
              className="relative overflow-hidden"
            >
              <Lanyard
                frontImage={person.frontImage}
                backImage={person.backImage}
                strapImage={person.strapImage}
                imageFit="cover"
                cardColor="#ffffff"
                orientation="portrait"
                finish="glossy"
                cornerRadius={0.3}
                size={0.6}
                anchor="center"
                strapLength={0.5}
                strapColor={person.strapColor}
                strapWidth={0.65}
                metal="silver"
                gravity={1}
                damping={0.5}
                elasticity={0.5}
                breeze={0.5}
                interactive
                intro
              />
            </div>

            <div className="mt-4 pt-4 border-t border-fg/[0.12] flex items-baseline justify-between gap-4">
              <h3 className="font-display text-xl sm:text-2xl text-fg tracking-tight">
                {person.name}
              </h3>
              <span className="font-mono-meta text-xs font-bold uppercase tracking-[0.22em] text-[#FF4D00] shrink-0">
                {person.designation}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
