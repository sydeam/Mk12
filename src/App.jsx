import React, { useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import LoadingOverlay from './components/LoadingOverlay';
import ThreeBackdrop from './components/ThreeBackdrop';
import Navbar from './components/Navbar';
import SayHelloDrawer from './components/SayHelloDrawer';
import Hero from './components/Hero';
import WhatsMarkSection from './components/WhatsMarkSection';
import ClientMarquee from './components/ClientMarquee';
import MarkMadeSection from './components/MarkMadeSection';
// import ServicesSection from './components/ServicesSection';
// import ProcessSection from './components/ProcessSection';
// import CasesSection from './components/CasesSection';
import LeadershipSection from './components/LeadershipSection';
import FinalCtaSection from './components/FinalCtaSection';
import ContactForm from './components/ContactForm';
// import PreFooterSection from './components/PreFooterSection';
import Footer from './components/Footer';
import { ScrollTrigger } from './lib/gsap';
import { destroyLenis, getLenis, initLenis } from './lib/lenis';
import { playIntro } from './lib/intro';

export default function App() {
  const [theme, setTheme] = useState(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.getAttribute('data-theme') || 'dark';
    }
    return 'dark';
  });
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);

    initLenis();

    const onTriggerReveal = () => {
      playIntro();
    };
    window.addEventListener('trigger-blob-reveal', onTriggerReveal);

    const onDocClick = (e) => {
      const anchor = e.target?.closest?.('a[href^="#"]');
      if (!anchor) return;
      const hash = anchor.getAttribute('href');
      if (!hash || hash === '#') return;
      const target = document.querySelector(hash);
      if (!target) return;

      e.preventDefault();
      const lenis = getLenis();
      if (lenis) {
        lenis.scrollTo(hash, { duration: 1.4 });
      } else {
        target.scrollIntoView({ behavior: 'smooth' });
      }
      if (window.location.hash !== hash) {
        window.history.pushState(null, '', hash);
      }
    };
    document.addEventListener('click', onDocClick);

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', refresh);
    document.fonts?.ready?.then(refresh);

    return () => {
      window.removeEventListener('trigger-blob-reveal', onTriggerReveal);
      document.removeEventListener('click', onDocClick);
      window.removeEventListener('load', refresh);
      destroyLenis();
    };
  }, []);

  useEffect(() => {
    ScrollTrigger.refresh();
  }, [drawerOpen]);

  const openSayHello = () => setDrawerOpen(true);

  return (
    <MotionConfig reducedMotion="user">
      <LoadingOverlay />

      {/* Dual 50.2vw Portal Panels (below loader at 999999, below theme wipe at 99999) */}
      <div
        data-portal-panel="left"
        aria-hidden="true"
        className="fixed top-0 left-0 h-screen bg-main pointer-events-none"
        style={{ width: '50.2vw', zIndex: 99000 }}
      />
      <div
        data-portal-panel="right"
        aria-hidden="true"
        className="fixed top-0 right-0 h-screen bg-main pointer-events-none"
        style={{ width: '50.2vw', zIndex: 99000 }}
      />

      <div id="landing-view" className="relative min-h-screen">
        <ThreeBackdrop theme={theme} />

        <Navbar
          theme={theme}
          setTheme={setTheme}
          onOpenSayHello={openSayHello}
        />

        <main className="relative z-10">
          <Hero onOpenSayHello={openSayHello} />
          <ClientMarquee />
          <WhatsMarkSection />
          <MarkMadeSection />
          {/* <ServicesSection onOpenSayHello={openSayHello} /> */}
          {/* <ProcessSection onOpenSayHello={openSayHello} /> */}
          {/* <CasesSection onOpenSayHello={openSayHello} /> */}
          <ContactForm />
          {/* <PreFooterSection onOpenSayHello={openSayHello} /> */}
          <LeadershipSection />
          <FinalCtaSection onOpenSayHello={openSayHello} />
        </main>

        <Footer onOpenSayHello={openSayHello} />
      </div>

      <SayHelloDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />
    </MotionConfig>
  );
}
