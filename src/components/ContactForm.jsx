import React, { useState } from 'react';
import { Icon } from '@iconify/react';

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
      <div className="rounded-3xl border border-white/10 theme-border bg-[#0C0C10] theme-surface p-8 sm:p-12 md:p-16 shadow-2xl">
        <div className="mb-8">
          <h2 className="animate-on-scroll font-display text-2xl sm:text-4xl font-extrabold text-white theme-text-primary">
            We&apos;d love to hear from you.
          </h2>
          <p className="animate-on-scroll delay-100 text-xs sm:text-sm text-neutral-400 theme-text-muted mt-1.5 font-grotesk">
            (it&apos;ll only take a sec)
          </p>
        </div>

        {submitted ? (
          <div className="rounded-2xl border border-[#D94F3D]/40 bg-[#D94F3D]/10 p-8 text-center animate-fade-slide-in">
            <Icon icon="solar:check-circle-bold" className="w-11 h-11 text-[#D94F3D] mx-auto mb-3" />
            <h3 className="font-display text-2xl font-bold text-white theme-text-primary">
              Hai received. Let&apos;s close your circle.
            </h3>
            <p className="text-sm text-neutral-300 theme-text-secondary mt-2">
              Our team will reach out to you within 24 hours.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-8">
            <p className="text-base sm:text-xl leading-[2] text-neutral-200 theme-text-secondary font-light">
              <span className="font-semibold text-[#D94F3D]">Hello / Hai.</span>{' '}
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
              . An email we can contact you at is{' '}
              <input
                type="email"
                required
                aria-label="Your email"
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                placeholder="you@brand.com"
                className="blank-input w-56 sm:w-72 inline-block"
              />
              . The company you associate with is called{' '}
              <input
                type="text"
                aria-label="Your company"
                value={form.company}
                onChange={(e) => setForm((p) => ({ ...p, company: e.target.value }))}
                placeholder="company name"
                className="blank-input w-48 sm:w-64 inline-block"
              />
              . If you know what your mark should look like, it would be{' '}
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

            <div>
              <button
                type="submit"
                className="group inline-flex items-center gap-3 px-7 py-3.5 rounded-full border border-white/25 theme-border hover:border-[#D94F3D] hover:bg-[#D94F3D] text-white theme-text-primary hover:text-white text-xs font-bold uppercase tracking-[0.22em] transition-all duration-200"
              >
                <Icon icon="solar:hand-shake-linear" className="w-5 h-5 text-[#D94F3D] group-hover:text-white transition-colors" />
                <span>Send It</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
