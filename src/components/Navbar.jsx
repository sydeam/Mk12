import React, { useEffect, useRef, useState } from 'react';
import { sitePages } from '../data/sitePages';
import { getLenis } from '../lib/lenis';
import WavingHand from './WavingHand';
// import { useState } from 'react';
// import PillNav from './reactbits/PillNav';

const desktopLinkStyle = 'rounded-md px-3 py-2.5 text-sm font-semibold text-fg/80 transition-colors hover:bg-fg/5 hover:text-accent-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent aria-[current=page]:text-accent-text';
const sayHelloStyle = 'font-nav rounded-full bg-accent px-3 sm:px-5 py-2.5 text-on-accent text-xs sm:text-[13px] font-semibold tracking-wide transition-colors hover:bg-accent/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-main';

function PageLinks({ currentPage, onNavigate, className = desktopLinkStyle }) {
  return sitePages.map(({ slug, title }) => (
    <a
      key={slug}
      href={`${import.meta.env.BASE_URL}${slug}/`}
      aria-current={currentPage?.slug === slug ? 'page' : undefined}
      onClick={onNavigate}
      className={className}
    >
      {title}
    </a>
  ));
}

function BrandLink({ href, onClick }) {
  return (
    <a
      href={href}
      onClick={onClick}
      className="group flex items-center gap-2.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-lg py-1 pr-2"
      aria-label="MARK TWELVE Home"
    >
      <img
        src={`${import.meta.env.BASE_URL}mark-twelve-scribble.png`}
        alt=""
        width="631"
        height="363"
        className="h-6 w-auto object-contain transition-transform duration-300 group-hover:scale-105 sm:h-8"
      />
      <span className="font-display whitespace-nowrap text-[15px] text-fg sm:text-xl">Mark Twelve</span>
    </a>
  );
}

export default function Navbar({ currentPage, onOpenSayHello }) {
  /* Restore with the bottom navigation.
  const [activeHref, setActiveHref] = useState('#home');
  */

  const header = useRef(null);
  useEffect(() => {
    const nav = header.current;
    const update = () => nav.toggleAttribute('data-scrolled', window.scrollY > 0);
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('pageshow', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('pageshow', update);
    };
  }, []);
  const [menuOpen, setMenuOpen] = useState(false);
  const menu = useRef(null);
  const closeButton = useRef(null);
  const pausedScroll = useRef(null);

  const restoreScroll = () => {
    pausedScroll.current?.start();
    pausedScroll.current = null;
  };

  useEffect(() => {
    if (!menuOpen) return;
    const desktop = window.matchMedia('(min-width: 1280px)');
    const handleDesktop = () => {
      if (desktop.matches) menu.current?.close();
    };
    desktop.addEventListener('change', handleDesktop);
    return () => {
      desktop.removeEventListener('change', handleDesktop);
      restoreScroll();
    };
  }, [menuOpen]);

  const openMenu = () => {
    menu.current.showModal();
    const lenis = getLenis();
    if (lenis && !lenis.isStopped) {
      pausedScroll.current = lenis;
      lenis.stop();
    }
    setMenuOpen(true);
    closeButton.current?.focus({ preventScroll: true });
  };

  const closeMenu = () => {
    menu.current.close();
    restoreScroll();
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

  const homeHref = currentPage ? import.meta.env.BASE_URL : '#home';

  return (
    <>
      <header ref={header} className="site-header font-nav fixed top-0 left-0 right-0 z-40 w-full px-3 py-3 sm:px-5 md:px-10">
        <div className="mx-auto flex min-h-10 max-w-7xl items-center justify-between gap-2 sm:min-h-12 xl:grid xl:grid-cols-[1fr_auto_1fr]">
          <div className="justify-self-start"><BrandLink href={homeHref} /></div>

          <nav aria-label="Primary" className="hidden items-center gap-3 xl:flex">
            <PageLinks currentPage={currentPage} />
          </nav>

          <div className="flex shrink-0 items-center justify-self-end">
            <button
              type="button"
              onClick={onOpenSayHello}
              className={`hidden items-center gap-2 xl:inline-flex ${sayHelloStyle}`}
            >
              Say Hello <WavingHand />
            </button>

            <button
              type="button"
              aria-label="Open navigation"
              aria-haspopup="dialog"
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              onClick={openMenu}
              className="grid h-10 w-10 place-items-center rounded-full border border-fg/15 text-fg hover:text-accent-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent xl:hidden"
            >
              <span aria-hidden="true" className="relative block h-4 w-4">
                <span className="absolute top-1/2 left-0 h-px w-full -translate-y-[3px] bg-current" />
                <span className="absolute top-1/2 left-0 h-px w-full translate-y-[3px] bg-current" />
              </span>
            </button>
          </div>
        </div>
      </header>

      <dialog
        ref={menu}
        id="mobile-navigation"
        aria-label="Navigation"
        className="mobile-menu font-nav"
        data-lenis-prevent
        onClose={() => setMenuOpen(false)}
      >
        <div className="mobile-menu-header flex items-center justify-between border-b border-fg/[0.12]">
          <BrandLink href={homeHref} onClick={closeMenu} />
          <button
            ref={closeButton}
            type="button"
            onClick={closeMenu}
            aria-label="Close navigation"
            className="grid h-10 w-10 place-items-center rounded-full border border-fg/15 text-fg hover:text-accent-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <span aria-hidden="true" className="relative block h-4 w-4">
              <span className="absolute top-1/2 left-0 h-px w-full rotate-45 bg-current" />
              <span className="absolute top-1/2 left-0 h-px w-full -rotate-45 bg-current" />
            </span>
          </button>
        </div>
        <div className="mobile-menu-content">
          <nav aria-label="Primary">
            <PageLinks currentPage={currentPage} onNavigate={closeMenu} className="mobile-menu-link" />
          </nav>
          <button
            type="button"
            className={`mobile-menu-contact ${sayHelloStyle}`}
            onClick={() => {
              closeMenu();
              onOpenSayHello();
            }}
          >
            Say Hello <WavingHand /> <span aria-hidden="true">↗</span>
          </button>
        </div>
      </dialog>

      {/* Bottom navigation retained for a future multi-page site.
      <div className="bottom-nav-bar">
        <PillNav
          logo={<img src={`${import.meta.env.BASE_URL}mark-twelve-scribble.png`} alt="MARK TWELVE" />}
          logoAlt="MARK TWELVE"
          logoHref="#home"
          items={bottomNavItems}
          activeHref={activeHref}
          theme="dark"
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
          barColor="rgba(23, 23, 23, 0.78)"
          textColor="#ffffff"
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
