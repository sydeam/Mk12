import React, { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import { AnimatePresence, motion } from 'motion/react';
import { DUR, EASE } from '../lib/motion';
import WavingHand from './WavingHand';

const whatsAppChat = 'https://wa.me/919391725839';

const requiredFields = [
  { name: 'name', label: 'Your name', type: 'text', autoComplete: 'name', placeholder: 'What do we call you?', pattern: String.raw`.*\S.*` },
  { name: 'business', label: 'Brand / Business name', type: 'text', autoComplete: 'organization', placeholder: 'The name behind the idea', pattern: String.raw`.*\S.*` },
  { name: 'email', label: 'Email address', type: 'email', autoComplete: 'email', placeholder: 'Your email address' },
  {
    name: 'phone',
    label: 'Phone number',
    type: 'tel',
    autoComplete: 'tel',
    placeholder: '+91',
    pattern: String.raw`\s*\+?(?:[\s.\(\)\-]*\d){7,15}[\s.\(\)\-]*`,
    title: 'Enter 7 to 15 digits, including your country code if applicable.',
  },
];

const choiceFields = [
  {
    name: 'service',
    label: 'What are you looking for?',
    messageLabel: 'Service',
    options: [
      'Video Production',
      'Digital Marketing',
      'Branding',
      'Photography',
      'Website Design & Development',
      "Not sure yet. Let's figure it out.",
    ],
  },
  {
    name: 'budget',
    label: "What's your estimated budget?",
    messageLabel: 'Estimated budget',
    options: ['Below ₹40,000', '₹40,000 – ₹75,000', '₹75,000 – ₹1,50,000', '₹1,50,000+', "Let's discuss."],
  },
];

const messageField = { name: 'message', label: 'Tell us what you have in mind' };
const fields = [...requiredFields, ...choiceFields, messageField];
const labelClass = 'block text-sm font-semibold text-fg';
const inputClass = 'mt-2 block w-full border border-fg/20 bg-transparent px-4 py-2.5 text-sm text-fg placeholder:text-muted focus-visible:border-accent focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent';

export default function SayHelloDrawer({ isOpen, onClose }) {
  const [form, setForm] = useState(() => Object.fromEntries(fields.map(({ name }) => [name, ''])));

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const handleChange = (event) => {
    const { name, value } = event.currentTarget;
    setForm(previous => ({ ...previous, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const details = fields.flatMap(({ name, label, messageLabel = label }) => {
      const value = form[name].trim();
      return value ? [`${messageLabel}: ${value}`] : [];
    });
    const message = ['Hello Mark Twelve!', '', ...details].join('\n');
    window.open(`${whatsAppChat}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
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

              <form onSubmit={handleSubmit} className="space-y-5">
                {requiredFields.map(({ label, name, ...inputProps }) => (
                  <div key={name}>
                    <label className={labelClass} htmlFor={`drawer-${name}`}>
                      {label} <span aria-hidden="true">*</span>
                    </label>
                    <input
                      {...inputProps}
                      id={`drawer-${name}`}
                      name={name}
                      required
                      value={form[name]}
                      onChange={handleChange}
                      className={`${inputClass} rounded-full`}
                    />
                  </div>
                ))}

                {choiceFields.map(({ name, label, options }) => (
                  <fieldset key={name} className="min-w-0">
                    <legend className={`${labelClass} mb-2`}>
                      {label} 
                    </legend>
                    {options.map(option => (
                      <label key={option} className="flex min-h-9 cursor-pointer items-center gap-3 text-sm text-fg">
                        <input
                          type="radio"
                          name={name}
                          value={option}
                          checked={form[name] === option}
                          onChange={handleChange}
                          className="h-4 w-4 shrink-0 accent-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                        />
                        {option}
                      </label>
                    ))}
                  </fieldset>
                ))}

                <div>
                  <label className={labelClass} htmlFor="drawer-message">
                    {messageField.label}
                  </label>
                  <textarea
                    id="drawer-message"
                    name={messageField.name}
                    rows="3"
                    value={form.message}
                    onChange={handleChange}
                    placeholder="The idea, the problem, the big plan. We're listening."
                    className={`${inputClass} resize-y rounded-xl`}
                  />
                </div>

                <button
                  type="submit"
                  aria-label="Let's Make Something. Open WhatsApp"
                  className="flex w-full items-center justify-center rounded-full bg-accent px-6 py-3.5 text-xs font-bold uppercase tracking-[0.12em] text-on-accent transition-colors hover:bg-accent/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                >
                  Let&apos;s make something.
                </button>
                <p className="text-xs text-muted">Real humans will get back to you. Promise.</p>
              </form>
            </div>

            {/* Bottom Immediate Response & Direct Contact */}
            <div className="pt-8 mt-8 border-t border-fg/[0.12] space-y-4">
              <p className="text-xs text-muted leading-relaxed">
                If you need a very immediate response, text us on WhatsApp:
              </p>

              <a
                href={`${whatsAppChat}?text=Hello%20Mark%20Twelve!`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 px-4 py-2.5 rounded-xl border border-fg/15 bg-surface-muted hover:border-accent transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <Icon icon="ic:baseline-whatsapp" aria-hidden="true" className="w-6 h-6 text-[#25D366]" />
                <span className="text-sm font-semibold text-fg">
                  Text us on WhatsApp
                </span>
              </a>

              <div className="pt-2 text-xs text-muted space-y-1 font-mono-meta">
                <div>
                  <span className="text-muted">Phone: </span>
                  <a href="tel:+919391725839" className="text-fg hover:text-accent-text transition-colors">
                    +91 9391725839
                  </a>
                </div>
                <div>
                  <span className="text-muted">Email: </span>
                  <a href="mailto:info.marktwelve@gmail.com" className="text-fg hover:text-accent-text transition-colors">
                    info.marktwelve@gmail.com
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
