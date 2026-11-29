/**
 * markTransition.js — Shared constants, typography loader, irregular marker clip-path,
 * and easing/color helpers for the unified ScrollMarkRail → PreFooterSection transition.
 */

export const MARK_CHARS = ['M', 'A', 'R', 'K', ' ', 'T', 'W', 'E', 'L', 'V', 'E'];
export const NON_SPACE_COUNT = 10;

export const MARK_TRANSITION_CONSTANTS = {
  markRedHex: '#d8503f',
  settledDarkHex: '#ffffff',
  settledLightHex: '#09090b',
  // Phase 1: Vertical bottom-to-top marker reveal across page scroll
  railStart: 'top top',
  railEnd: 'top 82%',
  railScrub: 0.35,
  railRevealStagger: 0.08,
  railRevealDuration: 0.24,
  // Phase 2: Seamless vertical-to-horizontal morph at PreFooter boundary
  handoffStart: 'top 82%',
  handoffEnd: 'top 30%',
  handoffScrub: 0.28,
  morphStaggerSec: 0.05,
  morphCharDurationSec: 0.55,
  morphEase: 'power3.inOut',
  arrivalOvershoot: 0.02, // ~2% scale overshoot before settling
  // Completion payoff
  underlineDurationSec: 0.52,
  founderFadeDurationSec: 0.48,
};

let fontsInjected = false;

/**
 * Ensures Inter 100 (Thin) and Bebas Neue are available without modifying index.html.
 */
export function ensureMarkFonts() {
  if (typeof document === 'undefined' || fontsInjected) return;
  fontsInjected = true;

  const existing = document.querySelector('link[data-mark-twelve-fonts="true"]');
  if (!existing) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.dataset.markTwelveFonts = 'true';
    link.href =
      'https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Inter:wght@100&display=swap';
    document.head.appendChild(link);
  }
}

/**
 * Builds an irregular jagged marker-edge clip-path that sweeps bottom-to-top
 * as `reveal` progresses from 0 (hidden at bottom) to 1 (fully revealed).
 */
export function buildMarkerClipPath(reveal, seed = 0) {
  const r = Math.max(0, Math.min(1, reveal));
  if (r <= 0.002) {
    return 'polygon(0% 102%, 100% 102%, 100% 102%, 0% 102%)';
  }
  if (r >= 0.995) {
    return 'polygon(-4% -4%, 104% -4%, 104% 104%, -4% 104%)';
  }

  const baseTop = (1 - r) * 100;
  // Irregular marker-edge teeth fade out smoothly as reveal hits 100%
  const jaggedAmp = (1 - Math.pow(r, 4)) * 11;
  const xs = [0, 18, 36, 54, 74, 90, 100];
  const points = xs.map((x, idx) => {
    const tooth = Math.sin(idx * 2.15 + seed * 1.9 + r * 6.0) * jaggedAmp;
    const y = Math.max(-4, Math.min(104, baseTop + tooth));
    return `${x}% ${y.toFixed(2)}%`;
  });

  return `polygon(${points.join(', ')}, 104% 104%, -4% 104%)`;
}

/**
 * Subtle ~2% arrival overshoot curve peaking near t = 0.86 and settling at 1.0.
 */
export function evalArrivalOvershoot(t, amplitude = MARK_TRANSITION_CONSTANTS.arrivalOvershoot) {
  if (t <= 0 || t >= 1) return 1;
  // Smooth bell focused near arrival [0.68..1.0]
  const arrivalWindow = Math.max(0, (t - 0.65) / 0.35);
  return 1 + amplitude * Math.sin(arrivalWindow * Math.PI);
}

/**
 * Smoothstep helper in [edge0, edge1].
 */
export function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Linear RGB interpolation between two 6-digit hex colors.
 */
export function mixHexColor(hexA, hexB, t) {
  const clamped = Math.max(0, Math.min(1, t));
  const a = parseInt(hexA.replace('#', ''), 16);
  const b = parseInt(hexB.replace('#', ''), 16);

  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;

  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;

  const r = Math.round(ar + (br - ar) * clamped);
  const g = Math.round(ag + (bg - ag) * clamped);
  const bl = Math.round(ab + (bb - ab) * clamped);

  return `rgb(${r}, ${g}, ${bl})`;
}
