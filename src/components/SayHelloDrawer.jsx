import React, { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';

/**
 * SayHelloDrawer — Left slide-over contact drawer from the Mark Twelve spec.
 * Fields: Name (Say hello), Email, Contact number, Message, Send.
 * Includes direct WhatsApp quick-response block with original WhatsApp green (#25D366).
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

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
    setTimeout(() => {
      setSent(false);
      setForm({ name: '', email: '', phone: '', message: '' });
    }, 3500);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex"
      role="dialog"
      aria-modal="true"
      aria-labelledby="say-hello-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Left Sidebar Panel */}
      <aside className="relative z-10 w-full max-w-md h-full bg-[#0E0E12] theme-surface border-r border-white/10 theme-border p-7 sm:p-10 flex flex-col justify-between overflow-y-auto shadow-2xl">
        <div>
          <div className="flex items-start justify-between gap-4 mb-10">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D94F3D]">
                MARK TWELVE
              </span>
              <h2
                id="say-hello-title"
                className="font-display text-3xl sm:text-4xl font-extrabold text-white theme-text-primary mt-1 leading-tight"
              >
                To say hello
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close contact drawer"
              className="w-12 h-12 rounded-full bg-[#D94F3D] hover:bg-[#E5604F] text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center shrink-0 shadow-lg shadow-[#D94F3D]/30 transition-transform hover:scale-105"
            >
              Close
            </button>
          </div>

          {sent ? (
            <div className="rounded-2xl border border-[#D94F3D]/40 bg-[#D94F3D]/10 p-6 text-center my-8">
              <Icon icon="solar:check-circle-bold" className="w-10 h-10 text-[#D94F3D] mx-auto mb-3" />
              <h3 className="font-display text-xl font-bold text-white theme-text-primary">
                Message received.
              </h3>
              <p className="text-sm text-neutral-300 theme-text-secondary mt-2">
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
                  className="w-full bg-transparent border-b border-white/20 theme-border focus:border-[#D94F3D] py-3 text-sm text-white theme-text-primary placeholder-neutral-500 outline-none transition-colors"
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
                  className="w-full bg-transparent border-b border-white/20 theme-border focus:border-[#D94F3D] py-3 text-sm text-white theme-text-primary placeholder-neutral-500 outline-none transition-colors"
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
                  className="w-full bg-transparent border-b border-white/20 theme-border focus:border-[#D94F3D] py-3 text-sm text-white theme-text-primary placeholder-neutral-500 outline-none transition-colors"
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
                  className="w-full bg-transparent border-b border-white/20 theme-border focus:border-[#D94F3D] py-3 text-sm text-white theme-text-primary placeholder-neutral-500 outline-none resize-none transition-colors"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 px-6 rounded-xl bg-white hover:bg-[#D94F3D] text-black hover:text-white font-bold text-xs uppercase tracking-[0.2em] flex items-center justify-between transition-colors duration-200"
              >
                <span>Send</span>
                <Icon icon="solar:arrow-right-linear" className="w-5 h-5" />
              </button>
            </form>
          )}
        </div>

        {/* Bottom Immediate Response & Direct Contact */}
        <div className="pt-8 mt-8 border-t border-white/10 theme-border space-y-4">
          <p className="text-xs text-neutral-400 theme-text-muted leading-relaxed">
            If you need a very immediate response, text us on WhatsApp:
          </p>

          <a
            href="https://wa.me/910000000000?text=Hai%20Mark%20Twelve!"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-3 px-4 py-2.5 rounded-xl border border-[#25D366]/35 bg-[#25D366]/10 hover:bg-[#25D366]/20 transition-colors"
          >
            <Icon icon="ic:baseline-whatsapp" className="w-6 h-6 text-[#25D366]" />
            <span className="text-sm font-semibold text-white theme-text-primary">
              Text us on WhatsApp
            </span>
          </a>

          <div className="pt-2 text-xs text-neutral-400 theme-text-muted space-y-1 font-grotesk">
            <div>
              <span className="text-neutral-500">Phone: </span>
              <a href="tel:+910000000000" className="text-white theme-text-primary hover:text-[#D94F3D]">
                +91 00000 00000
              </a>
            </div>
            <div>
              <span className="text-neutral-500">Email: </span>
              <a href="mailto:hello@marktwelve.in" className="text-white theme-text-primary hover:text-[#D94F3D]">
                hello@marktwelve.in
              </a>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
