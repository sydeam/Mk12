import { useEffect, useState } from 'react';

const progressDuration = 1400;
const completionHold = 180;
const maxFrameTime = 100;

export default function LoadingOverlay({ onComplete }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let previousFrame;
    let elapsed = 0;
    let frame;
    let timer;

    function update(now) {
      elapsed += Math.min(now - (previousFrame ?? now), maxFrameTime);
      previousFrame = now;
      const next = Math.min(100, Math.floor(elapsed / progressDuration * 100));
      setProgress(next);
      if (next < 100) {
        frame = requestAnimationFrame(update);
      } else {
        timer = window.setTimeout(onComplete, completionHold);
      }
    }

    frame = requestAnimationFrame(update);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [onComplete]);

  return (
    <div id="loading-overlay">
      <div id="loading-content">
        <p id="loading-brand">Mark Twelve</p>
        <div id="loading-bar-container" role="progressbar" aria-label="Loading" aria-valuenow={progress}>
          <div id="loading-bar" style={{ width: `${progress}%` }} />
        </div>
        <p id="loading-text" aria-hidden="true">
          LOADING {progress}%
        </p>
      </div>
    </div>
  );
}
