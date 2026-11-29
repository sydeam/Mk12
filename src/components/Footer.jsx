import React from 'react';
import { Icon } from '@iconify/react';
import { motion } from 'motion/react';
import { DUR, EASE } from '../lib/motion';

export default function Footer({ onOpenSayHello }) {
  const currentYear = new Date().getFullYear();

  return (
    <motion.footer
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: DUR.reveal, ease: EASE.out }}
      className="bg-surface border-t border-fg/[0.12] pt-12 pb-28 px-6 transition-colors duration-300"
    >
      <div className="max-w-7xl mx-auto rail-content-gutter flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        {/* Brand Logotype + Tagline */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-3">
            <img
              src="/mark-twelve-scribble.png"
              alt="MARK TWELVE"
              className="h-7 w-auto object-contain"
            />
            <span className="font-display text-fg text-lg tracking-[-0.04em] uppercase">
              MARK TWELVE
            </span>
          </div>
          <p className="text-xs text-muted tracking-wider font-mono-meta">
            Video Production · Digital Marketing · Branding · Photography
          </p>
        </div>

        {/* Navigation Links */}
        <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-fg/80">
          <a href="#mark-made" className="hover:text-accent-text transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded">Work</a>
          <a href="#craft" className="hover:text-accent-text transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded">Craft</a>
          <a href="#cases" className="hover:text-accent-text transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded">Cases</a>
          <a href="#story" className="hover:text-accent-text transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded">Story</a>
          <button
            type="button"
            onClick={onOpenSayHello}
            className="text-accent-text font-bold hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
          >
            Say Hello
          </button>
        </div>

        {/* Socials + Copyright */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex items-center gap-3">
            <a
              href="https://wa.me/910000000000?text=Hai%20Mark%20Twelve!"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp Mark Twelve"
              className="p-2 rounded-full border border-fg/[0.12] text-fg/80 hover:text-accent-text hover:border-accent transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <Icon icon="ic:baseline-whatsapp" className="w-5 h-5" />
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram Mark Twelve"
              className="p-2 rounded-full border border-fg/[0.12] text-fg/80 hover:text-accent-text hover:border-accent transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <Icon icon="mdi:instagram" className="w-5 h-5" />
            </a>
          </div>

          <div className="text-xs text-muted font-mono-meta">
            &copy; {currentYear} MARK TWELVE. All rights reserved.
          </div>
        </div>
      </div>
    </motion.footer>
  );
}
