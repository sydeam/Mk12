import React from 'react';
import Lanyard from './reactbits/Lanyard';
import ScrollFloat from './reactbits/ScrollFloat';

const BASE = import.meta.env.BASE_URL;

const LEADERSHIP_PROFILES = [
  {
    id: 'founder',
    designation: 'FOUNDER',
    title: 'Founder 1',
    name: 'Satya Gayathri',
    frontImage: `${BASE}founder/card-front.png`,
    backImage: `${BASE}founder/card-back.png`,
    strapImage: `${BASE}founder/band.png`,
    strapColor: '#111111',
  },
  {
    id: 'co-founder',
    designation: 'CO-FOUNDER',
    title: 'Founder 2',
    name: 'Co-Founder',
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
      aria-labelledby="leadership-title"
      className="relative z-10 py-14 md:py-20 px-6 max-w-6xl mx-auto"
    >
      <ScrollFloat
        id="leadership-title"
        containerClassName="!mt-0 !mb-10 md:!mb-14 w-full"
        textClassName="!font-display !text-3xl sm:!text-4xl md:!text-5xl !font-normal !leading-[1.08] !text-left text-fg"
      >
        Who let us do this?
      </ScrollFloat>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-14 items-start">
        {LEADERSHIP_PROFILES.map((person) => (
          <div key={person.id} className="flex flex-col">
            <h3 className="font-display text-xl sm:text-2xl text-fg">{person.title}</h3>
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
              <p className="font-display text-xl sm:text-2xl text-fg tracking-tight">
                {person.name}
              </p>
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
