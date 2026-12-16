import { useLayoutEffect, useRef } from 'react';
import { gsap } from '../lib/gsap';
import { nextSteps, services } from '../data/whatWeDo';
import ServiceHeroMotion from './ServiceHeroMotion';
import WavingHand from './WavingHand';
import './WhatWeDo.css';

const base = import.meta.env.BASE_URL;

function Action({ children, href, onClick, arrow = '↗', wave = false }) {
  const label = <>{children}{wave && <WavingHand />}<span aria-hidden="true">{arrow}</span></>;
  return href ? (
    <a href={href} className="services-action">{label}</a>
  ) : (
    <button type="button" onClick={onClick} className="services-action">{label}</button>
  );
}

function ServiceCard({ item, index, onOpenSayHello }) {
  const { id, name, title, description, offerings, action } = item;
  return (
    <article className="services-card" aria-labelledby={id}>
      <h3 className="services-card-label" id={id}>
        <span aria-hidden="true">{String(index + 1).padStart(2, '0')} / </span>{name}
      </h3>
      <div className="services-card-lead">
        <p className="services-card-title font-display">{title}</p>
        <div className="services-card-art">
          <img src={`${base}services/${id}.webp`} alt="" loading="lazy" decoding="async" />
        </div>
      </div>
      <p className="services-card-description">{description}</p>
      <div className="services-card-offerings">
        <p>What we do:</p>
        <ul>
          {offerings.map(offering => <li key={offering}>{offering}</li>)}
        </ul>
      </div>
      <div className="services-card-action"><Action onClick={onOpenSayHello}>{action}</Action></div>
    </article>
  );
}

export default function WhatWeDo({ onOpenSayHello }) {
  const page = useRef(null);

  useLayoutEffect(() => {
    const scope = page.current;
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from(scope.querySelector('.services-hero-content').children, {
        opacity: 0,
        y: 16,
        duration: .6,
        stagger: .07,
        ease: 'power3.out',
        clearProps: 'opacity,transform',
      });

      scope.querySelectorAll('.services-card').forEach(card => {
        gsap.from(card.querySelector('img'), {
          y: 28,
          scale: .87,
          rotation: -6,
          opacity: .3,
          duration: .72,
          ease: 'power3.out',
          clearProps: 'opacity,transform',
          scrollTrigger: { trigger: card, start: 'top 89%', once: true },
        });
      });
    }, scope);
    return () => media.revert();
  }, []);

  return (
    <main ref={page} className="services-page">
      <section className="services-hero" aria-labelledby="services-hero-title">
        <ServiceHeroMotion />
        <div className="services-wrap services-hero-content">
          <p className="services-kicker">WE WEAR A LOT OF HATS.</p>
          <h1 id="services-hero-title" className="font-display">All for your <span className="text-accent-text">business.</span></h1>
          <p>We shoot, design, write, market and build. Different skills, one purpose — making your business harder to miss.</p>
          <p>Need us to wear just one or two of those hats? That's cool too.</p>
          <Action href="#our-services" arrow="↓">Find Your Thing</Action>
        </div>
      </section>

      <section className="services-wrap services-catalog" id="our-services" aria-labelledby="services-catalog-title">
        <h2 className="services-section-title font-display" id="services-catalog-title">HERE'S WHERE WE COME IN.</h2>
        <div className="services-grid">
          {services.map((item, index) => <ServiceCard key={item.id} item={item} index={index} onOpenSayHello={onOpenSayHello} />)}
        </div>
      </section>

      <section className="services-wrap services-cta" aria-labelledby="services-cta-title">
        <h2 className="services-section-title font-display" id="services-cta-title">NOT SURE WHAT YOU NEED?</h2>
        <p>Good. You don't have to come to us with a marketing degree.</p>
        <p>Tell us about your business. We'll figure out the marketing part together.</p>
        <Action onClick={onOpenSayHello}>I Have a Business. You Figure It Out.</Action>
        <p className="services-cta-note">P.S. That's literally what we get paid for.</p>
      </section>

      <nav className="services-wrap services-next" aria-label="Explore Mark 12">
        {nextSteps.map(step => (
          <div className="services-next-card" key={step.name}>
            <p className="services-kicker">{step.name}</p>
            <h2 className="font-display">{step.title}</h2>
            <p>{step.description}</p>
            <div className="services-card-action">
              <Action href={step.slug ? `${base}${step.slug}/` : undefined} onClick={onOpenSayHello} wave={step.action === 'Say Hello'}>{step.action}</Action>
            </div>
          </div>
        ))}
      </nav>
    </main>
  );
}
