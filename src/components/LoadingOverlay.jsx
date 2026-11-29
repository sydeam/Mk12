import React, { useState, useEffect, useRef, useCallback } from 'react';
import BlobReveal from './BlobReveal';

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

    // Trigger WebGL shader reveal animation
    window.dispatchEvent(new CustomEvent('trigger-blob-reveal'));
  }, []);

  useEffect(() => {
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

  // Click anywhere handler
  const handleOverlayClick = () => {
    triggerBlobReveal();
  };

  const handleRevealComplete = () => {
    setOverlayHidden(true);
  };

  if (overlayHidden) return null;

  return (
    <div 
      id="loading-overlay"
      onClick={handleOverlayClick}
      style={{
        opacity: contentHidden && overlayHidden ? 0 : 1,
        transition: 'opacity 0.5s ease',
        cursor: isReady && !contentHidden ? 'pointer' : 'default',
        pointerEvents: contentHidden ? 'none' : 'auto'
      }}
    >
      {/* BlobReveal WebGL Canvas Container */}
      <div id="ripple-root" className="ready">
        <BlobReveal onComplete={handleRevealComplete} />
      </div>

      {/* Loading Content Overlay */}
      <div 
        id="loading-content" 
        className={contentHidden ? 'hidden' : ''}
        style={{
          opacity: contentHidden ? 0 : 1,
          transition: 'opacity 0.4s ease'
        }}
      >
        <div id="loading-brand">MARK TWELVE</div>
        
        <div id="loading-bar-container" className={contentHidden ? 'hidden' : ''}>
          <div id="loading-bar" style={{ width: `${progress}%`, transition: 'width 0.1s linear' }}></div>
        </div>

        <div id="loading-text" className={contentHidden ? 'hidden' : ''}>
          {isReady ? 'CLICK ANYWHERE TO ENTER' : `LOADING ${progress}%`}
        </div>
      </div>
    </div>
  );
}
