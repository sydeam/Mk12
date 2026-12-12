import React, { useEffect, useRef, useState } from 'react';
import { sitePages } from '../data/sitePages';
import { drawThemeScribble } from '../lib/drawThemeScribble';
// import { useState } from 'react';
// import PillNav from './reactbits/PillNav';

function PageLinks({ currentPage, onNavigate }) {
  return sitePages.map(({ slug, title }) => (
    <a
      key={slug}
      href={`${import.meta.env.BASE_URL}${slug}/`}
      aria-current={currentPage?.slug === slug ? 'page' : undefined}
      onClick={onNavigate}
      className="rounded-md px-3 py-2.5 text-sm font-semibold text-fg/80 transition-colors hover:bg-fg/5 hover:text-accent-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent aria-[current=page]:text-accent-text"
    >
      {title}
    </a>
  ));
}

export default function Navbar({ currentPage, theme, setTheme, onOpenSayHello }) {
  /* Restore with the bottom navigation.
  const [activeHref, setActiveHref] = useState('#home');
  */

  const wipe = useRef(null);
  useEffect(() => () => wipe.current?.(), []);
  const [menuOpen, setMenuOpen] = useState(false);
  const header = useRef(null);
  const menuButton = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;

    const onPointerDown = (event) => {
      if (!header.current?.contains(event.target)) setMenuOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      setMenuOpen(false);
      menuButton.current?.focus();
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const toggleTheme = () => {
    if (wipe.current) return;

    const root = document.documentElement;
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    const applyTheme = () => {
      root.dataset.theme = next;
      setTheme(next);
      try {
        localStorage.setItem('theme', next);
      } catch {
        // The selection still applies when storage is unavailable.
      }
    };

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      applyTheme();
      return;
    }

    wipe.current = drawThemeScribble(applyTheme, () => { wipe.current = null; });
  };

  /* Restore with the bottom navigation.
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
  */

  const isLight = theme === 'light';

  return (
    <>
      <header ref={header} className="site-header font-nav fixed top-0 left-0 right-0 z-40 w-full px-3 sm:px-5 md:px-10 py-3 bg-main/80 backdrop-blur-xl border-b border-fg/[0.12] transition-colors duration-300">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          <a
            href={currentPage ? import.meta.env.BASE_URL : '#home'}
            className="group flex items-center gap-2.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-lg py-1 pr-2"
            aria-label="MARK TWELVE Home"
          >
            <img
              src={`${import.meta.env.BASE_URL}${isLight ? 'logo-white.png' : 'logo-dark.png'}`}
              alt="MARK TWELVE"
              className="h-8 w-auto sm:h-12 object-contain transition-transform duration-300 group-hover:scale-105"
            />
          </a>

          <nav aria-label="Primary" className="hidden items-center gap-3 xl:flex">
            <PageLinks currentPage={currentPage} />
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="hidden sm:block">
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
                <span className="segment-label segment-dark">Dark</span>
                <span className="segment-label segment-light">Light</span>
              </div>
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle Light or Dark Theme"
              className="sm:hidden font-nav px-3 py-1.5 rounded-full border border-fg/15 text-[11px] font-medium text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {isLight ? 'Dark' : 'Light'}
            </button>

            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onOpenSayHello();
              }}
              className="font-nav rounded-full bg-accent px-3 sm:px-5 py-2.5 text-on-accent text-xs sm:text-[13px] font-semibold tracking-wide transition-colors hover:bg-accent/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-main"
            >
              Say Hello
            </button>

            <button
              ref={menuButton}
              type="button"
              aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              onClick={() => setMenuOpen(open => !open)}
              className="grid h-10 w-10 place-items-center rounded-full border border-fg/15 text-fg hover:text-accent-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent xl:hidden"
            >
              <span aria-hidden="true" className="relative block h-4 w-4">
                <span className={`absolute top-1/2 left-0 h-px w-full bg-current motion-safe:transition-transform ${menuOpen ? 'rotate-45' : '-translate-y-[3px]'}`} />
                <span className={`absolute top-1/2 left-0 h-px w-full bg-current motion-safe:transition-transform ${menuOpen ? '-rotate-45' : 'translate-y-[3px]'}`} />
              </span>
            </button>
          </div>
          <nav
            id="mobile-navigation"
            aria-label="Primary"
            className={`absolute right-3 top-full mt-2 w-[min(20rem,calc(100vw-2rem))] flex-col rounded-2xl border border-fg/15 bg-surface p-2 shadow-2xl sm:right-5 md:right-10 xl:hidden ${menuOpen ? 'flex' : 'hidden'}`}
          >
            <PageLinks currentPage={currentPage} onNavigate={() => setMenuOpen(false)} />
          </nav>
        </div>
      </header>

      {/* Bottom navigation retained for a future multi-page site.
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
      */}
    </>
  );
}
