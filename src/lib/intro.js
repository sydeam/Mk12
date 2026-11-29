import { gsap, ScrollTrigger, SplitText } from './gsap.js';
import { getLenis } from './lenis.js';

let introPlayed = false;

export function hasIntroPlayed() {
  return introPlayed;
}

export async function playIntro({ onPanelsComplete } = {}) {
  if (typeof window === 'undefined' || introPlayed) return;
  introPlayed = true;

  const leftPanel = document.querySelector('[data-portal-panel="left"]');
  const rightPanel = document.querySelector('[data-portal-panel="right"]');
  const heroContent = document.querySelector('[data-hero-content]');
  const bgWrap = document.querySelector('[data-hero-bg-wrap]');
  const headlineWrap = document.querySelector('[data-hero-headline-wrap]');
  const headlineEl = document.querySelector('[data-hero-headline]');
  const subcopyEl = document.querySelector('[data-hero-subcopy]');
  const accentEls = Array.from(document.querySelectorAll('[data-hero-accent]'));

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReduced) {
    if (heroContent) heroContent.classList.remove('hero-pending');
    if (leftPanel) leftPanel.style.display = 'none';
    if (rightPanel) rightPanel.style.display = 'none';
    onPanelsComplete?.();
    ScrollTrigger.refresh();
    return;
  }

  getLenis()?.stop();
  window.scrollTo(0, 0);

  try {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }
  } catch {
    // proceed
  }

  if (heroContent) {
    heroContent.classList.remove('hero-pending');
  }

  let headlineSplit = null;
  let subcopySplit = null;

  const ctx = gsap.context(() => {
    const tl = gsap.timeline({
      onComplete: () => {
        if (leftPanel) leftPanel.style.display = 'none';
        if (rightPanel) rightPanel.style.display = 'none';
        const clearTargets = [bgWrap, headlineWrap, ...accentEls].filter(Boolean);
        if (clearTargets.length) {
          gsap.set(clearTargets, { clearProps: 'transform,willChange' });
        }
        getLenis()?.start();
        ScrollTrigger.refresh();
      },
    });

    // t = 0.00: Panels open outward (50.2vw each)
    if (leftPanel && rightPanel) {
      tl.to(leftPanel, { xPercent: -100, duration: 1.1, ease: 'power4.inOut' }, 0);
      tl.to(
        rightPanel,
        {
          xPercent: 100,
          duration: 1.1,
          ease: 'power4.inOut',
          onComplete: () => onPanelsComplete?.(),
        },
        0
      );
    } else {
      onPanelsComplete?.();
    }

    // t = 0.15: Background wrapper settles scale 1.08 -> 1
    if (bgWrap) {
      tl.fromTo(
        bgWrap,
        { scale: 1.08, willChange: 'transform' },
        { scale: 1, duration: 1.6, ease: 'mtOut' },
        0.15
      );
    }

    // t = 0.30: Headline wrapper scale 0.96 -> 1
    if (headlineWrap) {
      tl.fromTo(
        headlineWrap,
        { scale: 0.96, willChange: 'transform' },
        { scale: 1, duration: 1.4, ease: 'mtOut' },
        0.3
      );
    }

    // t = 0.35: Headline chars masked lines + outward x settle
    if (headlineEl) {
      headlineSplit = SplitText.create(headlineEl, {
        type: 'lines,chars',
        mask: 'lines',
        linesClass: 'split-mask-wrap',
        aria: 'auto',
      });
      const chars = headlineSplit.chars || [];
      if (chars.length) {
        const mid = (chars.length - 1) / 2;
        tl.fromTo(
          chars,
          {
            yPercent: 105,
            x: (i) => (mid - i) * 3.2,
          },
          {
            yPercent: 0,
            x: 0,
            duration: 1.1,
            stagger: { amount: 0.6 },
            ease: 'mtOut',
          },
          0.35
        );
      }
    }

    // t = 0.95: Subcopy words masked reveal
    if (subcopyEl) {
      subcopySplit = SplitText.create(subcopyEl, {
        type: 'lines,words',
        mask: 'lines',
        linesClass: 'split-mask-wrap',
        aria: 'auto',
      });
      const words = subcopySplit.words || [];
      if (words.length) {
        tl.fromTo(
          words,
          { yPercent: 105 },
          {
            yPercent: 0,
            duration: 0.9,
            stagger: { amount: 0.4 },
            ease: 'mtOut',
          },
          0.95
        );
      }
    }

    // t = 1.25: Accent elements (CTAs, badge, cue)
    if (accentEls.length) {
      tl.fromTo(
        accentEls,
        { y: 20, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.8,
          stagger: 0.08,
          ease: 'mtOut',
        },
        1.25
      );
    }
  });

  return () => {
    headlineSplit?.revert();
    subcopySplit?.revert();
    ctx.revert();
  };
}
