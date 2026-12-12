import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';

const samples = [
  {
    service: 'Digital Marketing',
    quote: 'We finally had a content plan we could stick with, and every post had a reason to be there.',
  },
  {
    service: 'Creative Production',
    quote: 'We came in with a rough idea. The team turned it into something that felt like us from the very first cut.',
  },
  {
    service: 'Website Design',
    quote: 'The new site made it much easier to explain what we do and for people to get in touch.',
  },
];

export default function TestimonialsSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const reduceMotion = useReducedMotion();

  return (
    <section id="testimonials" aria-labelledby="testimonials-title" className="mx-auto max-w-6xl px-6 py-16 md:py-24">
      <h2 id="testimonials-title" className="font-display max-w-4xl text-3xl leading-tight sm:text-4xl lg:text-5xl">
        Don&apos;t just take our word for it.
      </h2>
      <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted md:text-lg">
        We could go on about how good we are. But we&apos;d rather let the people who pay us do the talking.
      </p>

      <div className="mt-8 grid overflow-hidden rounded-[1.75rem] border border-fg/15 md:grid-cols-[1fr_15rem] lg:grid-cols-[1fr_18rem]">
        <div className="relative flex min-h-72 flex-col overflow-hidden bg-surface-muted p-6 sm:p-9 lg:min-h-80 lg:p-12">
          <span aria-hidden="true" className="pointer-events-none absolute -right-2 -top-20 select-none font-serif text-[20rem] leading-none text-accent/15">“</span>
          <p className="relative font-mono-meta text-xs font-bold uppercase tracking-[0.15em] text-accent-text">
            Sample testimonials
          </p>
          <div aria-live="polite" className="relative my-auto py-6">
            <motion.blockquote
              key={activeIndex}
              initial={reduceMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="max-w-2xl text-xl font-semibold leading-snug sm:text-2xl lg:text-3xl"
            >
              “{samples[activeIndex].quote}”
            </motion.blockquote>
          </div>
        </div>

        <div role="group" aria-label="Choose a sample testimonial" className="grid gap-2 border-t border-fg/15 p-3 sm:p-4 md:content-center md:border-l md:border-t-0">
          {samples.map(({ service }, index) => (
            <button
              type="button"
              key={service}
              aria-pressed={index === activeIndex}
              onClick={() => setActiveIndex(index)}
              className="flex min-h-12 items-center justify-between gap-3 rounded-xl border border-transparent px-4 py-2 text-left text-sm font-semibold text-muted transition-colors hover:bg-surface-muted hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent aria-pressed:border-accent/40 aria-pressed:bg-accent/10 aria-pressed:text-accent-text"
            >
              {service} <span aria-hidden="true">↗</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
