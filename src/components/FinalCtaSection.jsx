import React from 'react';
import { motion } from 'motion/react';
import { Icon } from '@iconify/react';
import { DUR, EASE } from '../lib/motion';

/**
 * FinalCtaSection — Closing editorial call-to-action placed after
 * LeadershipSection (Founder & Co-Founder Lanyards).
 */
export default function FinalCtaSection({ onOpenSayHello }) {
  return (
    <section
      id="final-cta"
      aria-label="Work Together"
      className="relative z-10 py-24 md:py-32 px-6 max-w-5xl mx-auto text-center"
    >
      <motion.div
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: DUR.reveal, ease: EASE.out }}
        className="border-t border-fg/[0.12] pt-16 md:pt-20 flex flex-col items-center"
      >
        <span className="self-start font-mono-meta text-xs font-bold uppercase tracking-[0.2em] text-accent-text mb-6">
          Creative Marketing Agency
        </span>
        <h2 className="font-display text-3xl sm:text-5xl md:text-6xl text-fg tracking-tight leading-[1.06] max-w-4xl mb-6">
          Your search for a creative marketing team ends here.
        </h2>

        <p className="text-base sm:text-lg text-muted font-light leading-relaxed max-w-2xl mb-10">
          No more juggling freelancers, chasing updates, or figuring out what to do next. One team
          for your strategy, content, branding, ads, and websites.
        </p>

        <button
          type="button"
          onClick={onOpenSayHello}
          className="group inline-flex items-center justify-center gap-3 px-8 py-4 rounded-full bg-accent hover:bg-accent/90 text-on-accent text-sm sm:text-base font-semibold tracking-wide transition-all duration-300 shadow-lg shadow-accent/20 hover:shadow-accent/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-main"
        >
          <span>Let&apos;s Work Together</span>
          <Icon
            icon="solar:arrow-right-linear"
            aria-hidden="true"
            className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1"
          />
        </button>
      </motion.div>
    </section>
  );
}
