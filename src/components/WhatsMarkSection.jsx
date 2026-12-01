import React from 'react';
import { Icon } from '@iconify/react';
import ScrollFloat from './reactbits/ScrollFloat';

/**
 * WhatsMarkSection — Editorial two-column section below the Hero marquee.
 * Uses React Bits ScrollFloat exclusively on the heading and supporting copy.
 */
export default function WhatsMarkSection() {
  return (
    <section
      id="whats-mark"
      aria-label="What's MARK?"
      className="relative z-10 py-20 md:py-28 px-6 max-w-6xl mx-auto"
    >
      <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-14 items-center">
        {/* Left Column: ScrollFloat Text */}
        <div className="md:col-span-6 flex flex-col items-start text-left">
          <ScrollFloat
            effect="float"
            splitBy="chars"
            direction="up"
            order="start"
            fromColor="currentColor"
            animationDuration={1}
            ease="back.inOut(2)"
            scrollStart="center bottom+=50%"
            scrollEnd="bottom bottom-=40%"
            stagger={0.03}
            distance={120}
            stretch={2.3}
            smoothing={0}
            containerClassName="!my-0 w-full"
            textClassName="!font-display !text-3xl sm:!text-4xl md:!text-5xl lg:!text-[3.25rem] !font-normal !leading-[1.08] !text-left text-fg tracking-tight"
          >
            What&apos;s MARK?
          </ScrollFloat>

          <ScrollFloat
            effect="float"
            splitBy="chars"
            direction="up"
            order="start"
            fromColor="currentColor"
            animationDuration={1}
            ease="back.inOut(2)"
            scrollStart="center bottom+=50%"
            scrollEnd="bottom bottom-=40%"
            stagger={0.03}
            distance={120}
            stretch={2.3}
            smoothing={0}
            containerClassName="!mt-5 !mb-0 w-full"
            textClassName="!font-sans !text-base sm:!text-lg md:!text-xl !font-light !leading-relaxed !text-left text-muted"
          >
            For some, it&apos;s a circle. For some, a line. For you, it could be anything.
          </ScrollFloat>
        </div>

        {/* Right Column: Editorial Video Display Placeholder (no ScrollFloat) */}
        <div className="md:col-span-6 w-full">
          <div className="relative aspect-video w-full rounded-2xl border border-fg/[0.14] bg-surface overflow-hidden flex flex-col items-center justify-center p-6 text-center shadow-2xl">
            <div
              aria-hidden="true"
              className="w-16 h-16 rounded-full border border-[#FF4D00]/40 bg-[#FF4D00]/10 flex items-center justify-center mb-4"
            >
              <Icon icon="solar:play-bold" className="w-6 h-6 text-[#FF4D00] ml-0.5" />
            </div>
            <p className="font-display text-sm sm:text-base text-fg tracking-tight">
              What&apos;s MARK? — Brand Film
            </p>
            <p className="font-mono-meta text-[11px] uppercase tracking-[0.2em] text-muted mt-1.5">
              Video Asset Pending (16:9)
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
