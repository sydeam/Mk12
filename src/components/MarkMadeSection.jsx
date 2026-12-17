import React, { useEffect, useRef, useState } from 'react';
import { MARK_MADE_REELS } from '../data/markTwelveData';
import './MarkMadeSection.css';

const mediaBase = import.meta.env.BASE_URL + 'reels/';
const copies = [0, 1, 2, 3];

export default function MarkMadeSection() {
  const viewportRef = useRef(null);
  const positioned = useRef(false);
  const [paused, setPaused] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => setPaused(preference.matches);
    preference.addEventListener('change', change);
    return () => preference.removeEventListener('change', change);
  }, []);

  useEffect(() => {
    const viewport = viewportRef.current;
    const cards = Array.from(viewport.querySelectorAll('.reel-card'));
    const videos = cards.map(card => card.querySelector('video'));
    let onscreen = false;
    let interacting = false;
    let frame = 0;
    let lastTime = 0;
    let position = viewport.scrollLeft;
    let stride = 0;
    let width = 0;
    let cardWidth = 0;
    const playing = new Set();

    function paint() {
      const offset = viewport.scrollLeft;
      cards.forEach((card, index) => {
        const center = index * stride + cardWidth / 2 - offset;
        const distance = width <= 720 ? 0 : Math.min(1, Math.max(-1, (2 * center / width) - 1));
        const drop = distance ** 2 * 72;
        card.style.transform = `translateY(${drop}px) rotate(${distance * 7}deg)`;
        card.style.setProperty('--shade', Math.min(0.5, distance ** 2 * 0.32));
        const visible = center > -cardWidth / 2 && center < width + cardWidth / 2;
        const video = videos[index];
        if (!video) return;
        if (visible && onscreen && !paused && !document.hidden) {
          if (!playing.has(video)) {
            playing.add(video);
            video.play().catch(() => {});
          }
        } else if (playing.delete(video)) {
          video.pause();
        }
      });
    }

    function tick(time) {
      const elapsed = lastTime ? Math.min(time - lastTime, 64) : 0;
      lastTime = time;
      const cycle = stride * MARK_MADE_REELS.length;
      const focus = document.activeElement;
      const keyboardFocus = viewport.contains(focus) && focus.matches(':focus-visible');
      if (cycle && !interacting && !keyboardFocus) {
        // Keep subpixel progress between frames and adopt native swipe/keyboard scrolling.
        if (Math.abs(position - viewport.scrollLeft) > 1) position = viewport.scrollLeft;
        position += elapsed * (width <= 720 ? 0.015 : 0.017);
        if (position >= 2 * cycle) {
          position -= cycle;
          // The incoming copies should continue on the same video frame at the seam.
          videos.forEach((video, index) => {
            const incoming = videos[index - MARK_MADE_REELS.length];
            if (incoming && playing.has(video)) incoming.currentTime = video.currentTime;
          });
        }
        viewport.scrollLeft = position;
      }
      frame = requestAnimationFrame(tick);
    }

    function update() {
      cancelAnimationFrame(frame);
      lastTime = 0;
      paint();
      if (onscreen && !paused && !document.hidden) frame = requestAnimationFrame(tick);
    }

    function measure() {
      width = viewport.clientWidth || 1;
      cardWidth = cards[0].offsetWidth;
      stride = cards[1].offsetLeft - cards[0].offsetLeft;
      if (!positioned.current && stride) {
        position = stride * 0.48;
        viewport.scrollLeft = position;
        positioned.current = true;
      }
      paint();
    }

    const startTouch = () => { interacting = true; };
    const endTouch = () => { interacting = false; };
    const resize = new ResizeObserver(measure);
    const visibility = new IntersectionObserver(([entry]) => {
      onscreen = entry.isIntersecting;
      update();
    });
    measure();
    resize.observe(viewport);
    visibility.observe(viewport);
    viewport.addEventListener('scroll', paint, { passive: true });
    viewport.addEventListener('pointerdown', startTouch);
    window.addEventListener('pointerup', endTouch);
    window.addEventListener('pointercancel', endTouch);
    document.addEventListener('visibilitychange', update);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      visibility.disconnect();
      viewport.removeEventListener('scroll', paint);
      viewport.removeEventListener('pointerdown', startTouch);
      window.removeEventListener('pointerup', endTouch);
      window.removeEventListener('pointercancel', endTouch);
      document.removeEventListener('visibilitychange', update);
      playing.forEach(video => video.pause());
    };
  }, [paused]);

  return (
    <section id="mark-made" className="reel-section" aria-labelledby="mark-made-title">
      <header className="reel-heading">
        <h2 id="mark-made-title" className="font-display text-3xl sm:text-4xl md:text-5xl text-fg">
          Mark Made
        </h2>
        <p className="text-sm sm:text-base font-light leading-relaxed text-muted">
          Take a look at what we&apos;ve been creating.
        </p>
      </header>
      <div className="reel-viewport" ref={viewportRef} data-lenis-prevent-horizontal>
        <div className="reel-track">
          {copies.map(copy => MARK_MADE_REELS.map((reel, index) => (
            <a key={copy + reel.id} className="reel-card"
              href={`https://www.instagram.com/reel/${reel.id}/`} target="_blank" rel="noreferrer"
              aria-label={`Watch Mark Made reel ${index + 1} on Instagram`} aria-hidden={copy > 0 || undefined}
              tabIndex={copy > 0 ? -1 : 0}>
              {reel.posterOnly ? (
                <>
                  <img src={mediaBase + reel.id + '.webp'} loading="lazy" decoding="async" alt="" />
                  <span className="reel-card-label" aria-hidden="true">Watch on Instagram ↗</span>
                </>
              ) : (
                <video src={mediaBase + reel.id + '.mp4'} poster={mediaBase + reel.id + '.webp'}
                  muted playsInline loop preload="none" aria-hidden="true" />
              )}
            </a>
          )))}
        </div>
      </div>
    </section>
  );
}
