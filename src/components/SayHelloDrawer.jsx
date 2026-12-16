import React, { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import { AnimatePresence, motion } from 'motion/react';
import { DUR, EASE } from '../lib/motion';
import WavingHand from './WavingHand';

/**
 * SayHelloDrawer — Left slide-over contact drawer from the Mark Twelve spec.
 * Fields: Name (Say hello), Email, Contact number, Message, Send.
 */
export default function SayHelloDrawer({ isOpen, onClose }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
  });
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
    setTimeout(() => {
      setSent(false);
      setForm({ name: '', email: '', phone: '', message: '' });
    }, 3500);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-labelledby="say-hello-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: DUR.micro, ease: EASE.out }}
            className="fixed inset-0 bg-main/75 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Left Sidebar Panel */}
          <motion.aside
            data-lenis-prevent
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ duration: DUR.micro + 0.15, ease: EASE.out }}
            className="relative z-10 w-full max-w-md h-full bg-surface border-r border-fg/[0.12] p-7 sm:p-10 flex flex-col justify-between overflow-y-auto shadow-2xl"
          >
            <div>
              <div className="flex items-start justify-between gap-4 mb-10">
                <div>
                  <span className="font-mono-meta text-[11px] font-bold uppercase tracking-[0.2em] text-accent-text">
                    MARK TWELVE
                  </span>
                  <h2
                    id="say-hello-title"
                    className="font-display text-3xl sm:text-4xl text-fg mt-1"
                  >
                    To say <span className="whitespace-nowrap">hello <WavingHand /></span>
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close contact drawer"
                  className="w-12 h-12 rounded-full bg-accent text-on-accent text-xs font-bold uppercase tracking-wider flex items-center justify-center shrink-0 transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  Close
                </button>
              </div>

              {sent ? (
                <div className="rounded-2xl border border-accent/40 bg-accent/10 p-6 text-center my-8">
                  <Icon icon="solar:check-circle-bold" className="w-10 h-10 text-accent mx-auto mb-3" />
                  <h3 className="font-display text-xl text-fg">
                    Message received.
                  </h3>
                  <p className="text-sm text-muted mt-2">
                    We&apos;ll get back to you shortly — or ping us on WhatsApp below for an immediate response.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label className="sr-only" htmlFor="drawer-name">Name</label>
                    <input
                      id="drawer-name"
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                      placeholder="Say hello (Your Name)"
                      className="w-full bg-transparent border-b border-fg/20 focus:border-accent py-3 text-sm text-fg placeholder:text-muted outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label className="sr-only" htmlFor="drawer-email">Email</label>
                    <input
                      id="drawer-email"
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                      placeholder="Email"
                      className="w-full bg-transparent border-b border-fg/20 focus:border-accent py-3 text-sm text-fg placeholder:text-muted outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label className="sr-only" htmlFor="drawer-phone">Contact number</label>
                    <input
                      id="drawer-phone"
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                      placeholder="Contact number"
                      className="w-full bg-transparent border-b border-fg/20 focus:border-accent py-3 text-sm text-fg placeholder:text-muted outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label className="sr-only" htmlFor="drawer-message">Your message</label>
                    <textarea
                      id="drawer-message"
                      rows="3"
                      required
                      value={form.message}
                      onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                      placeholder="Your message"
                      className="w-full bg-transparent border-b border-fg/20 focus:border-accent py-3 text-sm text-fg placeholder:text-muted outline-none resize-none transition-colors"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 px-6 rounded-xl bg-fg text-main hover:bg-accent hover:text-on-accent font-bold text-xs uppercase tracking-[0.2em] flex items-center justify-between transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <span>Send</span>
                    <Icon icon="solar:arrow-right-linear" className="w-5 h-5" />
                  </button>
                </form>
              )}
            </div>

            {/* Bottom Immediate Response & Direct Contact */}
            <div className="pt-8 mt-8 border-t border-fg/[0.12] space-y-4">
              <p className="text-xs text-muted leading-relaxed">
                If you need a very immediate response, text us on WhatsApp:
              </p>

              <a
                href="https://wa.me/910000000000?text=Hai%20Mark%20Twelve!"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 px-4 py-2.5 rounded-xl border border-fg/15 bg-surface-muted hover:border-accent transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <Icon icon="ic:baseline-whatsapp" className="w-6 h-6 text-accent" />
                <span className="text-sm font-semibold text-fg">
                  Text us on WhatsApp
                </span>
              </a>

              <div className="pt-2 text-xs text-muted space-y-1 font-mono-meta">
                <div>
                  <span className="text-muted">Phone: </span>
                  <a href="tel:+910000000000" className="text-fg hover:text-accent-text transition-colors">
                    +91 00000 00000
                  </a>
                </div>
                <div>
                  <span className="text-muted">Email: </span>
                  <a href="mailto:hello@marktwelve.in" className="text-fg hover:text-accent-text transition-colors">
                    hello@marktwelve.in
                  </a>
                </div>
              </div>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
