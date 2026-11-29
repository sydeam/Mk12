import React, { useEffect, useState } from 'react';
import LoadingOverlay from './components/LoadingOverlay';
import ThreeBackdrop from './components/ThreeBackdrop';
import Navbar from './components/Navbar';
import SayHelloDrawer from './components/SayHelloDrawer';
import ScrollMarkRail from './components/ScrollMarkRail';
import Hero from './components/Hero';
import MarkMadeSection from './components/MarkMadeSection';
import ClientMarquee from './components/ClientMarquee';
import ServicesSection from './components/ServicesSection';
import ProcessSection from './components/ProcessSection';
import CasesSection from './components/CasesSection';
import ContactForm from './components/ContactForm';
import PreFooterSection from './components/PreFooterSection';
import Footer from './components/Footer';

export default function App() {
  const [theme, setTheme] = useState('dark');
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const scroller = document.getElementById('landing-view');
    const observerOptions = {
      root: scroller || null,
      rootMargin: '0px',
      threshold: 0.1,
    };

    const checkVisibility = () => {
      const scrollElements = document.querySelectorAll('.animate-on-scroll');
      const viewportHeight = window.innerHeight;
      scrollElements.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top <= viewportHeight - 40 && rect.bottom >= 40) {
          el.classList.add('animate');
        } else if (rect.top > viewportHeight + 80 || rect.bottom < -80) {
          el.classList.remove('animate');
        }
      });
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate');
        } else {
          entry.target.classList.remove('animate');
        }
      });
    }, observerOptions);

    const scrollElements = document.querySelectorAll('.animate-on-scroll');
    scrollElements.forEach((el) => observer.observe(el));

    checkVisibility();
    if (scroller) scroller.addEventListener('scroll', checkVisibility, { passive: true });
    window.addEventListener('scroll', checkVisibility, { passive: true });

    return () => {
      observer.disconnect();
      if (scroller) scroller.removeEventListener('scroll', checkVisibility);
      window.removeEventListener('scroll', checkVisibility);
    };
  }, []);

  const openSayHello = () => setDrawerOpen(true);

  return (
    <>
      <LoadingOverlay />

      <div
        id="landing-view"
        className="fixed inset-0 overflow-y-auto overflow-x-hidden z-10 selection:bg-[#D94F3D] selection:text-white"
      >
        <ThreeBackdrop theme={theme} />

        <Navbar
          theme={theme}
          setTheme={setTheme}
          onOpenSayHello={openSayHello}
        />

        <ScrollMarkRail />

        <main className="relative z-10 pl-14 md:pl-20">
          {/* pl-14/pl-20 = dedicated left gutter so sections never overlap the MARK TWELVE rail */}
          <Hero onOpenSayHello={openSayHello} />
          <MarkMadeSection />
          <ClientMarquee />
          <ServicesSection onOpenSayHello={openSayHello} />
          <ProcessSection onOpenSayHello={openSayHello} />
          <CasesSection onOpenSayHello={openSayHello} />
          <ContactForm />
          <PreFooterSection onOpenSayHello={openSayHello} />
        </main>

        <Footer onOpenSayHello={openSayHello} />
      </div>

      <SayHelloDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />
    </>
  );
}
