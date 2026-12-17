import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { sitePages } from '../data/sitePages';
import WavingHand from './WavingHand';

const services = [
  'Digital Marketing',
  'Performance Marketing',
  'Creative Production',
  'Content & Strategy',
  'Website Development',
];

const socialProfiles = [
  { label: 'Instagram', href: 'https://www.instagram.com/letsmarktwelve_/' },
  { label: 'LinkedIn' },
  { label: 'YouTube' },
];

const linkStyle = 'inline-block rounded-sm py-1 transition-colors hover:text-accent-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';
const groupHeading = 'mb-3 text-sm font-bold leading-snug text-fg sm:text-base';

export default function Footer({ onOpenSayHello }) {
  const reducedMotion = useReducedMotion();
  const base = import.meta.env.BASE_URL;

  return (
    <footer className="relative z-10 border-t border-fg/15 text-fg">
      <div className="mx-auto max-w-6xl px-6 pb-6 pt-14 [container-type:inline-size] sm:pb-10 md:pt-20">
        <h2 data-text-reveal className="font-display whitespace-nowrap text-[min(3.5rem,4.65cqw)] leading-[1.04]">
          Good things start with a <span className="text-accent-text">hello. <WavingHand /></span>
        </h2>
        <p data-text-reveal className="mt-5 text-base leading-relaxed text-muted md:text-lg">
          Business enquiries. Creative collaborations. Randomly brilliant ideas. We're listening.
        </p>
        <button
          type="button"
          onClick={onOpenSayHello}
          className="mx-auto mt-6 flex min-h-12 w-fit items-center gap-3 rounded-full bg-accent px-6 text-sm font-bold text-on-accent transition-colors hover:bg-accent/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-main"
        >
          Say Hello <WavingHand /> <span aria-hidden="true">↗</span>
        </button>

        <div className="mt-10 rounded-3xl border border-fg/15 bg-surface-muted px-5 pb-5 pt-7 sm:mt-12 sm:p-8 lg:p-10">
          <div className="grid gap-x-4 gap-y-8 min-[375px]:grid-cols-2 sm:gap-x-6 lg:grid-cols-4">
            <nav aria-label="Footer">
              <h3 className={groupHeading}>The usual stuff</h3>
              <ul className="text-sm leading-relaxed text-muted">
                <li><a href={base} className={linkStyle}>Home</a></li>
                {sitePages.map(({ slug, footerLabel }) => (
                  <li key={slug}>
                    <a href={`${base}${slug}/`} className={linkStyle}>{footerLabel}</a>
                  </li>
                ))}
                <li><button type="button" onClick={onOpenSayHello} className={linkStyle}>Contact</button></li>
              </ul>
            </nav>

            <div>
              <h3 className={groupHeading}>Find us on your feed</h3>
              <ul className="text-sm leading-relaxed text-muted">
                {socialProfiles.map(({ label, href }) => (
                  <li key={label}>
                    {href ? (
                      <a href={href} className={linkStyle} target="_blank" rel="noopener noreferrer">
                        {label} <span aria-hidden="true" className="text-accent-text">↗</span>
                      </a>
                    ) : (
                      <span className="inline-block py-1">{label} <span aria-hidden="true">↗</span></span>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className={groupHeading}>Things we get paid to do</h3>
              <ul className="space-y-2 text-sm leading-relaxed text-muted">
                {services.map(service => <li key={service}>{service}</li>)}
              </ul>
            </div>

            <div>
              <h3 className={groupHeading}>Where we exist</h3>
              <address className="space-y-2 text-sm not-italic leading-relaxed text-muted">
                <p>Hyderabad, India</p>
                <p>
                  <span className="block">Email address</span>
                  <a href="mailto:info.marktwelve@gmail.com" className={`${linkStyle} break-words max-w-full`}>info.marktwelve@gmail.com</a>
                </p>
                <p>
                  <span className="block">Phone number</span>
                  <a href="tel:+919391725839" className={`${linkStyle} break-words max-w-full`}>+91 9391725839</a>
                </p>
              </address>
            </div>
          </div>

          <div className="mt-8 border-t border-fg/15 pt-8 sm:mt-10 sm:pt-10">
            <motion.p
              initial={reducedMotion ? false : { y: 12 }}
              whileInView={{ y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              className="font-display text-center text-[clamp(2.5rem,10vw,7rem)] leading-none"
            >
              MARK TWELVE<span className="text-accent-text">.</span>
            </motion.p>
            <div className="mt-6 flex flex-wrap justify-between gap-x-6 gap-y-2 font-mono-meta text-xs leading-relaxed text-muted sm:mt-10">
              <p>© 2026 Mark Twelve. All rights reserved.</p>
              <p className="font-bold text-sm">Made by us. Obviously.😁</p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
