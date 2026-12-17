import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';

const testimonials = [
  {
    client: 'Mangalya Shopping Mall',
    service: 'Creative Production',
    quote: 'We really liked the concepts and how the videos turned out. The team was quick with the execution, and there was hardly anything we wanted to change.',
  },
  {
    client: 'The Pattus by Sindhu',
    service: 'Personal Branding & Digital Marketing',
    quote: "So many people have come up to me and said they've seen my videos. It feels really good when people recognise me through my content. I love how the team brings out my personality without making it feel forced.",
  },
  {
    client: 'HSHB Academy',
    service: 'Performance Marketing',
    quote: 'We were particularly happy with the quality of leads we received through Google Ads. We saw better conversions, and the social media content helped us show what we actually offer our students.',
  },
];

export default function TestimonialsSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const { client, service, quote } = testimonials[activeIndex];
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
          <div aria-live="polite" aria-atomic="true" className="relative my-auto">
            <span className="block font-mono-meta text-xs font-bold uppercase tracking-[0.15em] text-accent-text">
              {client}
            </span>
            <span className="mt-1 block text-sm text-muted">{service}</span>
            <motion.blockquote
              key={client}
              initial={reduceMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="mt-6 max-w-2xl text-xl font-semibold leading-snug sm:text-2xl lg:text-3xl"
            >
              “{quote}”
            </motion.blockquote>
          </div>
        </div>

        <div role="group" aria-label="Choose a client testimonial" className="grid gap-2 border-t border-fg/15 p-3 sm:p-4 md:content-center md:border-l md:border-t-0">
          {testimonials.map(({ client }, index) => (
            <button
              type="button"
              key={client}
              aria-pressed={index === activeIndex}
              onClick={() => setActiveIndex(index)}
              className="flex min-h-12 items-center justify-between gap-3 rounded-xl border border-transparent px-4 py-2 text-left text-sm font-semibold text-muted transition-colors hover:bg-surface-muted hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent aria-pressed:border-accent/40 aria-pressed:bg-accent/10 aria-pressed:text-accent-text"
            >
              {client} <span aria-hidden="true">↗</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
