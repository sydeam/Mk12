import Lenis from 'lenis';
import { gsap, ScrollTrigger } from './gsap.js';

let lenis = null;
let tick = null;

function updateDebugCounter(deltaInst, deltaTick) {
  if (typeof window === 'undefined') return;
  const dbg = (window.__lenisDebug = window.__lenisDebug || {
    activeInstances: 0,
    activeTickers: 0,
  });
  dbg.activeInstances = Math.max(0, dbg.activeInstances + deltaInst);
  dbg.activeTickers = Math.max(0, dbg.activeTickers + deltaTick);
}

export function initLenis() {
  if (typeof window === 'undefined') return null;
  if (lenis || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return lenis;
  }

  lenis = new Lenis({
    duration: 1.2,
    smoothWheel: true,
    wheelMultiplier: 0.9,
  });
  lenis.on('scroll', ScrollTrigger.update);
  tick = (time) => lenis.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  updateDebugCounter(1, 1);
  return lenis;
}

export function destroyLenis() {
  if (!lenis) return;
  gsap.ticker.remove(tick);
  lenis.destroy();
  lenis = null;
  tick = null;
  gsap.ticker.lagSmoothing(500, 33);
  updateDebugCounter(-1, -1);
}

export const getLenis = () => lenis;
