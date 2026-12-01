import React, { useEffect, useState } from 'react';
import PillNav from './reactbits/PillNav';
import SpecularButton from './reactbits/SpecularButton';
import { getLenis } from '../lib/lenis';

export default function Navbar({ theme, setTheme, onOpenSayHello }) {
  const [activeHref, setActiveHref] = useState('#home');

  const toggleTheme = () => {
    const currentTheme = document.documentElement.getAttribute('data-theme') || theme || 'dark';
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      document.documentElement.setAttribute('data-theme', newTheme);
      try {
        localStorage.setItem('theme', newTheme);
      } catch {
        // ignore storage errors
      }
      setTheme(newTheme);
      return;
    }

    getLenis()?.stop();

    // Cinematic Cascade Transition Animation (20 vertical bars)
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
      try {
        localStorage.setItem('theme', newTheme);
      } catch {
        // ignore storage errors
      }
      setTheme(newTheme);

      bars.forEach((bar) => {
        bar.style.transformOrigin = bar.style.transformOrigin === 'top' ? 'bottom' : 'top';
        const delay = Math.random() * 0.3;
        bar.style.transitionDelay = `${delay}s`;
        bar.style.transform = 'scaleY(0)';
      });

      setTimeout(() => {
        overlay.classList.remove('active');
        getLenis()?.start();
      }, 800);
    }, 900);
  };

  const bottomNavItems = [
    { label: 'Home', href: '#home' },
    { label: 'Work', href: '#mark-made' },
    { label: 'Craft', href: '#craft' },
    { label: 'Cases', href: '#cases' },
    { label: 'Story', href: '#story' },
  ];

  // Track active section smoothly while scrolling window
  useEffect(() => {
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
    window.addEventListener('scroll', updateActive, { passive: true });
    window.addEventListener('resize', updateActive, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateActive);
      window.removeEventListener('resize', updateActive);
    };
  }, []);

  const isLight = theme === 'light';

  return (
    <>
      {/* Top Header Bar: Logo Mark on Left, Theme Toggle Centered, Say Hello SpecularButton on Right */}
      <header className="site-header font-nav fixed top-0 left-0 right-0 z-40 w-full px-5 md:px-10 py-3 bg-main/80 backdrop-blur-xl border-b border-fg/[0.12] transition-colors duration-300">
        <div className="max-w-7xl mx-auto relative flex items-center justify-between gap-4">
          <a
            href="#home"
            className="group flex items-center gap-2.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-lg py-1 pr-2"
            aria-label="MARK TWELVE Home"
          >
            <img
              src={`${import.meta.env.BASE_URL}mark-twelve-scribble.png`}
              alt="MARK TWELVE"
              className="h-7 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
            />
            <span className="font-display text-fg text-sm sm:text-base tracking-[-0.04em] uppercase transition-colors duration-300 group-hover:text-accent">
              MARK TWELVE
            </span>
          </a>

          {/* Top Center: Segmented Light / Dark Mode Switch */}
          <div className="hidden sm:block absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 z-10">
            <div
              className="segmented-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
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
              className="sm:hidden font-nav px-3 py-1.5 rounded-full border border-fg/15 text-[11px] font-medium text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {isLight ? 'Dark' : 'Light'}
            </button>

            <SpecularButton
              size="sm"
              radius={14}
              tint={isLight ? 'rgb(241, 240, 237)' : 'rgb(23, 23, 23)'}
              tintOpacity={0.75}
              textColor={isLight ? '#000000' : '#ffffff'}
              lineColor="rgb(var(--c-accent))"
              baseColor={isLight ? '#a3a3a3' : '#525252'}
              intensity={1}
              idleIntensity={0.35}
              shineSize={10}
              shineFade={34}
              thickness={1.2}
              glow={1}
              followMouse
              proximity={250}
              onClick={onOpenSayHello}
              className="font-nav text-xs sm:text-[13px] font-semibold tracking-wide"
            >
              Say Hello
            </SpecularButton>
          </div>
        </div>
      </header>

      {/* Preserved Bottom-Center Pill Navigation */}
      <div className="bottom-nav-bar">
        <PillNav
          logo={<img src={`${import.meta.env.BASE_URL}mark-twelve-scribble.png`} alt="MARK TWELVE" />}
          logoAlt="MARK TWELVE"
          logoHref="#home"
          items={bottomNavItems}
          activeHref={activeHref}
          theme={theme}
          itemStyle="pill"
          hoverEffect="fill"
          indicator="dot"
          layout="split"
          surface="glass"
          size="md"
          bounce={0.3}
          stretch={0.5}
          collapse="auto"
          intro
          menuDirection="up"
          barColor={isLight ? 'rgba(241, 240, 237, 0.85)' : 'rgba(23, 23, 23, 0.78)'}
          textColor={isLight ? '#000000' : '#ffffff'}
          highlightColor="rgb(var(--c-accent))"
          highlightTextColor="#000000"
          ariaLabel="Primary Bottom Navigation"
          className="font-nav"
        />
      </div>
    </>
  );
}
