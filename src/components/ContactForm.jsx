import React, { useState } from 'react';
import { Icon } from '@iconify/react';
import { motion } from 'motion/react';
import { DUR, EASE } from '../lib/motion';
import WavingHand from './WavingHand';

export default function ContactForm() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    company: '',
    markVision: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setForm({ name: '', email: '', company: '', markVision: '' });
    }, 4000);
  };

  return (
    <section id="contact" className="py-24 px-6 max-w-5xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: DUR.reveal, ease: EASE.out }}
        className="rounded-3xl border border-fg/[0.12] bg-surface p-8 sm:p-12 md:p-16 shadow-2xl"
      >
        <div className="mb-8">
          <h2 className="font-display text-2xl sm:text-4xl text-fg">
            We&apos;d love to hear from you.
          </h2>
          <p className="text-xs sm:text-sm text-muted mt-1.5 font-mono-meta">
            (it&apos;ll only take a sec)
          </p>
        </div>

        {submitted ? (
          <div className="rounded-2xl border border-accent/40 bg-accent/10 p-8 text-center">
            <Icon icon="solar:check-circle-bold" className="w-11 h-11 text-accent mx-auto mb-3" />
            <h3 className="font-display text-2xl text-fg">
              Hai received. Let&apos;s close your circle.
            </h3>
            <p className="text-sm text-muted mt-2">
              Our team will reach out to you within 24 hours.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="text-base sm:text-xl leading-[2] text-fg/85 font-light">
              <p>
                <span className="font-semibold text-accent-text">Hello / Hai. <WavingHand /></span>{' '}
                Your name is{' '}
                <input
                  type="text"
                  required
                  aria-label="Your name"
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="your name"
                  className="blank-input w-48 sm:w-64 inline-block"
                />
                .
              </p>
              <p>
                An email we can contact you at is{' '}
                <input
                  type="email"
                  required
                  aria-label="Your email"
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  placeholder="you@brand.com"
                  className="blank-input w-56 sm:w-72 inline-block"
                />
                .
              </p>
              <p>
                The company you associate with is called{' '}
                <input
                  type="text"
                  aria-label="Your company"
                  value={form.company}
                  onChange={(e) => setForm((p) => ({ ...p, company: e.target.value }))}
                  placeholder="company name"
                  className="blank-input w-48 sm:w-64 inline-block"
                />
                .
              </p>
              <p>
                If you know what your mark should look like, it would be{' '}
                <input
                  type="text"
                  aria-label="Your mark vision"
                  value={form.markVision}
                  onChange={(e) => setForm((p) => ({ ...p, markVision: e.target.value }))}
                  placeholder="unforgettable, bold, iconic"
                  className="blank-input w-64 sm:w-96 inline-block"
                />
                .
              </p>
            </div>

            <div className="flex justify-center">
              <button
                type="submit"
                className="inline-flex items-center gap-3 px-7 py-3.5 rounded-full bg-accent hover:bg-accent/90 text-on-accent text-xs font-bold uppercase tracking-[0.22em] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <Icon icon="solar:hand-shake-linear" className="w-5 h-5" />
                <span>Send It</span>
              </button>
            </div>
          </form>
        )}
      </motion.div>
    </section>
  );
}
