import React from 'react';
import { Icon } from '@iconify/react';

export default function Footer({ onOpenSayHello }) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer border-t border-white/10 theme-border pt-12 pb-28 px-6">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        {/* Brand Logotype + Tagline */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-3">
            <img
              src="/mark-twelve-scribble.png"
              alt="MARK TWELVE"
              className="h-7 w-auto object-contain"
            />
            <span className="font-display font-extrabold text-white theme-text-primary text-lg tracking-[0.2em] uppercase">
              MARK TWELVE
            </span>
          </div>
          <p className="text-xs text-neutral-400 theme-text-muted tracking-wider font-grotesk">
            Video Production · Digital Marketing · Branding · Photography
          </p>
        </div>

        {/* Navigation Links */}
        <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-neutral-300 theme-text-secondary">
          <a href="#mark-made" className="hover:text-[#D94F3D] transition-colors">Work</a>
          <a href="#craft" className="hover:text-[#D94F3D] transition-colors">Craft</a>
          <a href="#cases" className="hover:text-[#D94F3D] transition-colors">Cases</a>
          <a href="#story" className="hover:text-[#D94F3D] transition-colors">Story</a>
          <button
            type="button"
            onClick={onOpenSayHello}
            className="text-[#D94F3D] font-bold hover:underline"
          >
            Say Hello
          </button>
        </div>

        {/* Socials (Original Green WhatsApp Icon) + Copyright */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex items-center gap-3">
            <a
              href="https://wa.me/910000000000?text=Hai%20Mark%20Twelve!"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp Mark Twelve"
              className="p-2 rounded-full border border-white/10 theme-border hover:border-[#25D366]/60 transition-colors"
            >
              <Icon icon="ic:baseline-whatsapp" className="w-5 h-5 text-[#25D366]" />
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram Mark Twelve"
              className="p-2 rounded-full border border-white/10 theme-border text-neutral-300 theme-text-primary hover:text-[#D94F3D] hover:border-[#D94F3D]/60 transition-colors"
            >
              <Icon icon="mdi:instagram" className="w-5 h-5" />
            </a>
          </div>

          <div className="text-xs text-neutral-500 font-grotesk">
            &copy; {currentYear} MARK TWELVE. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
}
