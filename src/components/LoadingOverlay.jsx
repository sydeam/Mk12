import React, { useState, useEffect, useRef, useCallback } from 'react';

export default function LoadingOverlay() {
  const [progress, setProgress] = useState(0);
  const [isReady, setIsReady] = useState(false);
  const [contentHidden, setContentHidden] = useState(false);
  const [overlayHidden, setOverlayHidden] = useState(false);

  const hasTriggeredRef = useRef(false);
  const autoTimerRef = useRef(null);

  const triggerBlobReveal = useCallback(() => {
    if (hasTriggeredRef.current) return;
    hasTriggeredRef.current = true;

    if (autoTimerRef.current) clearTimeout(autoTimerRef.current);

    // Fade loading text and bar
    setContentHidden(true);

    // Trigger post-load reveal animation (handled by src/lib/intro.js)
    window.dispatchEvent(new CustomEvent('trigger-blob-reveal'));

    setTimeout(() => {
      setOverlayHidden(true);
    }, 450);
  }, []);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setProgress(100);
      setIsReady(true);
      triggerBlobReveal();
      return undefined;
    }

    // Smooth progress loading bar animation over 1.4s
    const startTime = performance.now();
    const duration = 1400;

    let frameId;
    const updateProgress = (now) => {
      const elapsed = now - startTime;
      const pct = Math.min(Math.floor((elapsed / duration) * 100), 100);
      setProgress(pct);

      if (pct < 100) {
        frameId = requestAnimationFrame(updateProgress);
      } else {
        setIsReady(true);
        // Fallback: auto-trigger reveal after 2.5 seconds if user doesn't click
        autoTimerRef.current = setTimeout(() => {
          triggerBlobReveal();
        }, 2500);
      }
    };

    frameId = requestAnimationFrame(updateProgress);

    return () => {
      if (frameId) cancelAnimationFrame(frameId);
      if (autoTimerRef.current) clearTimeout(autoTimerRef.current);
    };
  }, [triggerBlobReveal]);

  const handleOverlayClick = () => {
    triggerBlobReveal();
  };

  if (overlayHidden) return null;

  return (
    <div
      id="loading-overlay"
      onClick={handleOverlayClick}
      style={{
        opacity: contentHidden ? 0 : 1,
        transition: 'opacity 0.45s ease',
        cursor: isReady && !contentHidden ? 'pointer' : 'default',
        pointerEvents: contentHidden ? 'none' : 'auto',
      }}
    >
      {/* Loading Content Overlay */}
      <div
        id="loading-content"
        className={contentHidden ? 'hidden' : ''}
        style={{
          opacity: contentHidden ? 0 : 1,
          transition: 'opacity 0.4s ease',
        }}
      >
        <div id="loading-brand">MARK TWELVE</div>

        <div id="loading-bar-container" className={contentHidden ? 'hidden' : ''}>
          <div
            id="loading-bar"
            style={{ width: `${progress}%`, transition: 'width 0.1s linear' }}
          />
        </div>

        <div id="loading-text" className={contentHidden ? 'hidden' : ''}>
          {isReady ? 'CLICK ANYWHERE TO ENTER' : `LOADING ${progress}%`}
        </div>
      </div>
    </div>
  );
}
