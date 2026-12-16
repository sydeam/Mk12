import React, { useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import LoadingOverlay from './components/LoadingOverlay';
import Navbar from './components/Navbar';
import SayHelloDrawer from './components/SayHelloDrawer';
import Hero from './components/Hero';
import WhatsMarkSection from './components/WhatsMarkSection';
import ClientMarquee from './components/ClientMarquee';
import MarkMadeSection from './components/MarkMadeSection';
import ServicesSection from './components/ServicesSection';
import TestimonialsSection from './components/TestimonialsSection';
// import ProcessSection from './components/ProcessSection';
// import CasesSection from './components/CasesSection';
import LeadershipSection from './components/LeadershipSection';
import FinalCtaSection from './components/FinalCtaSection';
// import PreFooterSection from './components/PreFooterSection';
import Footer from './components/Footer';
import { ScrollTrigger } from './lib/gsap';
import { destroyLenis, getLenis, initLenis } from './lib/lenis';
import { playIntro } from './lib/intro';
import { sitePages } from './data/sitePages';
import WhoWeAre from './components/WhoWeAre';
import WhatWeDo from './components/WhatWeDo';
import { ProjectStudy, WorkIndex } from './components/SelectedWork';
import { portfolioSlug, projectPath, workProjects } from './data/workProjects';

export default function App() {
  const path = window.location.pathname.replace(/\/index\.html$/, '/').replace(/\/$/, '');
  const project = workProjects.find(({ slug }) => path === `${import.meta.env.BASE_URL}${projectPath(slug)}`);
  const currentPage = sitePages.find(({ slug }) =>
    project ? slug === portfolioSlug : path === `${import.meta.env.BASE_URL}${slug}`
  );
  const [theme, setTheme] = useState(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.getAttribute('data-theme') || 'dark';
    }
    return 'dark';
  });
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (currentPage) {
      document.title = `${project?.client ?? currentPage.title} | MARK TWELVE`;
      return;
    }
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);

    initLenis();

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
      document.removeEventListener('click', onDocClick);
      window.removeEventListener('load', refresh);
      destroyLenis();
    };
  }, [currentPage, project]);

  useEffect(() => {
    ScrollTrigger.refresh();
  }, [drawerOpen]);

  const openSayHello = () => setDrawerOpen(true);

  return (
    <MotionConfig reducedMotion="user">
      {!currentPage && (
        <>
          <LoadingOverlay onReveal={playIntro} />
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
        </>
      )}

      <div id="landing-view" className="relative min-h-screen">
        <Navbar
          currentPage={currentPage}
          theme={theme}
          setTheme={setTheme}
          onOpenSayHello={openSayHello}
        />

        {currentPage?.slug === 'who-we-are' ? (
          <WhoWeAre onOpenSayHello={openSayHello} />
        ) : currentPage?.slug === 'what-we-do' ? (
          <WhatWeDo onOpenSayHello={openSayHello} />
        ) : currentPage?.slug === portfolioSlug ? (
          project ? <ProjectStudy project={project} /> : <WorkIndex />
        ) : currentPage ? (
          <main className="hero-stage grid min-h-[100svh] place-items-center px-6 pb-20 pt-32 text-center">
            <h1 className="font-display max-w-5xl text-4xl sm:text-6xl lg:text-7xl">{currentPage.title}</h1>
          </main>
        ) : (
          <main className="relative z-10">
            <div className="hero-stage min-h-[100svh] flex flex-col">
              <Hero onOpenSayHello={openSayHello} />
              <ClientMarquee />
            </div>
            <WhatsMarkSection />
            <MarkMadeSection />
            {/* <ProcessSection onOpenSayHello={openSayHello} /> */}
            {/* <CasesSection onOpenSayHello={openSayHello} /> */}
            {/* <PreFooterSection onOpenSayHello={openSayHello} /> */}
            <LeadershipSection />
            <ServicesSection />
            <TestimonialsSection />
            <FinalCtaSection onOpenSayHello={openSayHello} />
          </main>
        )}

        <Footer onOpenSayHello={openSayHello} />
      </div>

      <SayHelloDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />
    </MotionConfig>
  );
}
