import React, { useLayoutEffect, useRef } from 'react';
import { Icon } from '@iconify/react';
import { gsap } from '../lib/gsap';

const services = [
  { name: 'Digital Marketing', icon: 'solar:globus-linear' },
  { name: 'Performance Marketing', icon: 'solar:graph-up-linear' },
  { name: 'Creative Production', icon: 'solar:clapperboard-play-linear' },
  { name: 'Content & Strategy', icon: 'solar:pen-new-square-linear' },
  { name: 'Website Design & Development', icon: 'solar:code-square-linear' },
];

export default function ServicesSection() {
  const gridRef = useRef(null);

  useLayoutEffect(() => {
    const grid = gridRef.current;
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from(grid.children, {
        opacity: 0,
        y: 18,
        ease: 'power2.out',
        duration: 1,
        stagger: 0.24,
        scrollTrigger: {
          trigger: grid,
          start: 'top bottom',
          end: 'bottom 80%',
          scrub: true,
        },
      });
    });
    return () => media.revert();
  }, []);

  return (
    <section id="craft" aria-labelledby="services-title" className="mx-auto max-w-6xl px-6 py-16 md:py-24">
      <div className="border-t border-fg/15 pt-12 md:pt-16">
        <h2 id="services-title" className="font-display max-w-4xl text-3xl leading-tight sm:text-4xl lg:text-5xl">
          We do more than make things look good.
        </h2>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted md:text-lg">
          Good-looking content is great. Content that actually does something for your business?  <span className=" text-base  text-muted md:text-lg font-bold">Even better.</span>
        </p>
        <ul ref={gridRef} className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
          {services.map(({ name, icon }) => (
            <li
              key={name}
              className="flex min-h-28 flex-col justify-between gap-4 rounded-2xl border border-fg/15 bg-surface-muted p-4 text-sm font-semibold sm:p-5 lg:text-base"
            >
              <Icon icon={icon} aria-hidden="true" className="h-6 w-6 text-accent-text" />
              <span>{name}</span>
            </li>
          ))}
        </ul>
        <a
          href={`${import.meta.env.BASE_URL}what-we-do/`}
          className="mx-auto mt-8 flex min-h-12 w-fit max-w-full items-center justify-center gap-3 rounded-full bg-accent px-5 py-3 text-center text-sm font-bold text-on-accent transition-colors hover:bg-accent/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-main"
        >
          Find Out What We Can Do for You <span aria-hidden="true">↗</span>
        </a>
      </div>
    </section>
  );
}
