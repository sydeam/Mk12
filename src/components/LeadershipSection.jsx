import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import Lanyard from './reactbits/Lanyard';
import FlipCard from './reactbits/FlipCard';
import { PROCESS_STEPS } from '../data/markTwelveData';
import { EASE } from '../lib/motion';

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
 * LeadershipSection — Dual interactive 3D Lanyard cards for Founder & Co-Founder,
 * followed by compact interactive Flip ID cards immediately before the Footer.
 */
export default function LeadershipSection() {
  const [isLight, setIsLight] = useState(() =>
    typeof document !== 'undefined'
      ? document.documentElement.getAttribute('data-theme') === 'light'
      : false
  );

  useEffect(() => {
    const update = () => {
      setIsLight(document.documentElement.getAttribute('data-theme') === 'light');
    };
    update();
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    return () => observer.disconnect();
  }, []);

  const surfaceColor = isLight ? '#F8F8F6' : '#171717';
  const fgColor = isLight ? '#000000' : '#FFFFFF';

  return (
    <section
      id="leadership"
      aria-label="Leadership"
      className="relative z-10 py-14 md:py-20 px-6 max-w-6xl mx-auto"
    >
      {/* Founder & Co-Founder Lanyards */}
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

      {/* Compact Flip ID Cards (~18% smaller) */}
      <div className="mt-16 md:mt-20 pt-12 border-t border-fg/[0.12] max-w-4xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {PROCESS_STEPS.map((step, i) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.65, delay: i * 0.07, ease: EASE.out }}
            >
              <FlipCard
                width="100%"
                height={195}
                axis="y"
                flipOnClick
                draggable
                dragDistance={0}
                tilt
                tiltMax={12}
                glare
                glareOpacity={0.22}
                hoverScale={1.03}
                perspective={1100}
                stiffness={170}
                damping={20}
                radius={18}
                shadow
                shadowColor="#000000"
                shadowOpacity={0.45}
                background={surfaceColor}
                color={fgColor}
                ariaLabel={`${step.num} ${step.title} — click or press Enter to flip`}
                className="border border-fg/[0.12]"
                front={
                  <div className="h-full p-5 sm:p-6 flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <span className="font-display text-2xl text-accent">{step.num}</span>
                      <span className="font-mono-meta text-[10px] uppercase tracking-[0.2em] text-muted">
                        click for flip
                      </span>
                    </div>
                    <div>
                      <h3 className="font-display text-lg sm:text-xl text-fg mb-1.5">
                        {step.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-muted leading-relaxed line-clamp-2">
                        {step.body}
                      </p>
                    </div>
                  </div>
                }
                back={
                  <div className="h-full p-5 sm:p-6 flex flex-col justify-between bg-surface-muted">
                    <div className="flex items-center justify-between">
                      <span className="font-mono-meta text-[11px] font-bold uppercase tracking-[0.2em] text-accent-text">
                        Phase {step.num}
                      </span>
                      <span className="w-7 h-px bg-fg/20" aria-hidden="true" />
                    </div>
                    <p className="text-xs sm:text-sm text-fg/90 leading-relaxed">
                      {step.body}
                    </p>
                    <div className="flex items-center justify-between pt-2 border-t border-fg/[0.12]">
                      <span className="font-mono-meta text-[10px] text-muted">{step.title}</span>
                      <span className="font-mono-meta text-[10px] text-accent-text uppercase tracking-wider">
                        Aligned &amp; Built Together
                      </span>
                    </div>
                  </div>
                }
              />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
