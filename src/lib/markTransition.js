/**
 * markTransition.js — Shared constants & helpers for the ScrollMarkRail → PreFooterSection
 * vertical-to-horizontal MARK TWELVE transition.
 */

export const MARK_CHARS = ['M', 'A', 'R', 'K', ' ', 'T', 'W', 'E', 'L', 'V', 'E'];

export const MARK_TRANSITION_CONSTANTS = {
  // Phase 1: Top-to-bottom rail reveal across page scroll
  railStart: 'top top',
  railEnd: 'top 82%',
  railRevealStagger: 0.08,
  railRevealDuration: 0.24,
  // Phase 2: Scrub-driven vertical-to-horizontal morph at PreFooter boundary
  handoffStart: 'top 82%',
  handoffEnd: 'top 38%',
  morphStaggerSec: 0.04,
  morphCharDurationSec: 0.52,
  morphEase: 'mtInOut',
};
