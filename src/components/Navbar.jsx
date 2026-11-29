import React, { useEffect, useState } from 'react';

export default function Navbar({ theme, setTheme, onOpenSayHello }) {
  const [activeHref, setActiveHref] = useState('#home');

  const toggleTheme = () => {
    const currentTheme = document.documentElement.getAttribute('data-theme') || theme || 'dark';
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      document.documentElement.setAttribute('data-theme', newTheme);
      setTheme(newTheme);
      return;
    }

    // Cinematic Cascade Transition Animation
    let overlay = document.getElementById('theme-transition-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'theme-transition-overlay';
      overlay.className = 'theme-transition-overlay';

      const barsContainer = document.createElement('div');
      barsContainer.className = 'bars-container';

      for (let i = 0; i < 20; i++) {
        const bar = document.createElement('div');
        bar.className = 'transition-bar';
        bar.style.flex = (Math.random() * 3 + 1).toString();
        barsContainer.appendChild(bar);
      }

      overlay.appendChild(barsContainer);
      document.body.appendChild(overlay);
    }

    void overlay.offsetWidth;
    overlay.setAttribute('data-target-theme', newTheme);
    overlay.classList.add('active');

    const bars = overlay.querySelectorAll('.transition-bar');
    setTimeout(() => {
      bars.forEach((bar) => {
        bar.style.transformOrigin = Math.random() > 0.5 ? 'top' : 'bottom';
        const delay = Math.random() * 0.4;
        bar.style.transitionDelay = `${delay}s`;
        bar.style.transform = 'scaleY(1)';
      });
    }, 10);

    setTimeout(() => {
      document.documentElement.setAttribute('data-theme', newTheme);
      setTheme(newTheme);

      bars.forEach((bar) => {
        bar.style.transformOrigin = bar.style.transformOrigin === 'top' ? 'bottom' : 'top';
        const delay = Math.random() * 0.3;
        bar.style.transitionDelay = `${delay}s`;
        bar.style.transform = 'scaleY(0)';
      });

      setTimeout(() => {
        overlay.classList.remove('active');
      }, 800);
    }, 900);
  };

  const bottomNavItems = [
    { name: 'Home', href: '#home' },
    { name: 'Work', href: '#mark-made' },
    { name: 'Craft', href: '#craft' },
    { name: 'Cases', href: '#cases' },
    { name: 'Story', href: '#story' },
  ];

  // Track active section smoothly while scrolling #landing-view
  useEffect(() => {
    const scroller = document.getElementById('landing-view');
    if (!scroller) return;

    const sectionIds = ['home', 'mark-made', 'craft', 'cases', 'story'];

    const updateActive = () => {
      const viewMid = window.innerHeight * 0.42;
      let current = '#home';

      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= viewMid) {
          current = `#${id}`;
        }
      }
      setActiveHref(current);
    };

    updateActive();
    scroller.addEventListener('scroll', updateActive, { passive: true });
    window.addEventListener('resize', updateActive, { passive: true });
    return () => {
      scroller.removeEventListener('scroll', updateActive);
      window.removeEventListener('resize', updateActive);
    };
  }, []);

  return (
    <>
      {/* Top Header Bar: Brand on Left, Segmented Theme Toggle Centered, Say Hello Button on Right */}
      <header className="site-header font-geist fixed top-0 left-0 right-0 z-40 w-full px-5 md:px-10 py-3 bg-[#0A0A0C]/75 backdrop-blur-xl border-b border-white/10 transition-colors duration-300">
        <div className="max-w-7xl mx-auto relative flex items-center justify-between gap-4">
          {/* Top Left: Scribble Mark only (no brand text) */}
          <a
            href="#home"
            className="font-geist flex items-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D94F3D] rounded-lg py-1 pr-2"
            aria-label="MARK TWELVE Home"
          >
            <img
              src="/mark-twelve-scribble.png"
              alt="MARK TWELVE"
              className="h-7 w-auto object-contain"
            />
          </a>

          {/* Top Center: Segmented Light / Dark Mode Switch */}
          <div className="hidden sm:block absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 z-10">
            <div
              className="segmented-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D94F3D]"
              onClick={toggleTheme}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  toggleTheme();
                }
              }}
              tabIndex={0}
              role="button"
              aria-label="Toggle Light or Dark Theme"
            >
              <div className="segmented-indicator" />
              <span className="segment-label segment-light">Light</span>
              <span className="segment-label segment-dark">Dark</span>
            </div>
          </div>

          {/* Top Right: Mobile Theme Toggle + Say Hello CTA */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle Light or Dark Theme"
              className="sm:hidden font-geist px-3 py-1.5 rounded-full border border-white/15 theme-border text-[11px] font-medium text-neutral-200 theme-text-primary"
            >
              {theme === 'dark' ? 'Light' : 'Dark'}
            </button>

            <button
              type="button"
              onClick={onOpenSayHello}
              className="font-geist px-4 sm:px-5 py-2 rounded-xl bg-[#D94F3D] hover:bg-[#E5604F] text-white text-xs sm:text-[13px] font-semibold tracking-wide transition-all duration-200 shadow-lg shadow-[#D94F3D]/25 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D94F3D] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0C]"
            >
              Say Hello
            </button>
          </div>
        </div>
      </header>

      {/* Bottom Anchored Glassmorphic Navigation Pill (Navigation Links Only) */}
      <nav
        aria-label="Primary Bottom Navigation"
        className="bottom-nav-container no-scrollbar"
      >
        {bottomNavItems.map((item) => {
          const isActive = activeHref === item.href;
          return (
            <a
              key={item.name}
              href={item.href}
              aria-current={isActive ? 'page' : undefined}
              className={`bottom-nav-item ${isActive ? 'active' : ''}`}
            >
              {item.name}
            </a>
          );
        })}
      </nav>
    </>
  );
}
