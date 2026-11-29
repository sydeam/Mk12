import React, { useRef, useEffect, useState, useCallback } from 'react';
import { gsap } from 'gsap';

/**
 * FloatingGallery ("ani code") — Physics-based modular media gallery.
 *
 * Features:
 *  - Continuous downward drift with per-item speed multiplier & seamless wrap
 *  - Supports images, looping videos, and modular branded placeholders
 *  - Click any card to freeze, travel smoothly to center, and zoom up to 160% (capped at 90% container fit)
 *  - Click again or click background to release back into its drifting slot
 */

const DEFAULT_CARD_W = 220;
const DEFAULT_CARD_H = 280;
const SPEED_REF = 40; // px/sec at speed=50
const ZOOM = 1.6;
const ZOOM_FIT = 0.9;

const LAYOUT = [
  { w: 220, h: 280, x: 12, y: 10 },
  { w: 260, h: 200, x: 42, y: 35 },
  { w: 200, h: 260, x: 74, y: 8 },
  { w: 240, h: 240, x: 24, y: 62 },
  { w: 220, h: 300, x: 60, y: 72 },
  { w: 190, h: 220, x: 86, y: 48 },
];

function hash01(i) {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function buildPlaceholderDataUri(index, title = '', tag = '', w = 660, h = 840) {
  const num = String(index + 1).padStart(2, '0');
  const palettes = [
    ['141418', '241513', 'D94F3D'],
    ['181214', '2A1714', 'D94F3D'],
    ['111115', '1D1D24', 'D94F3D'],
    ['1B1413', '0E0E12', 'E5604F'],
    ['121216', '221615', 'D94F3D'],
    ['161315', '0C0C0F', 'D94F3D'],
  ];
  const [c1, c2, accent] = palettes[index % palettes.length];
  const safeTitle = (title || `MEDIA SLOT ${num}`).replace(/[<>&'"]/g, '');
  const safeTag = (tag || 'IMAGE / VIDEO READY').replace(/[<>&'"]/g, '');

  return (
    `data:image/svg+xml,` +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">` +
        `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
        `<stop offset="0%" stop-color="#${c1}"/>` +
        `<stop offset="100%" stop-color="#${c2}"/>` +
        `</linearGradient></defs>` +
        `<rect width="${w}" height="${h}" fill="url(#g)"/>` +
        `<rect x="20" y="20" width="${w - 40}" height="${h - 40}" rx="20" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="2" stroke-dasharray="10 10"/>` +
        `<circle cx="${w / 2}" cy="${h * 0.43}" r="42" fill="rgba(217,79,61,0.16)" stroke="#${accent}" stroke-width="2"/>` +
        `<polygon points="${w / 2 - 11},${h * 0.43 - 15} ${w / 2 + 17},${h * 0.43} ${w / 2 - 11},${h * 0.43 + 15}" fill="#${accent}"/>` +
        `<text x="${w / 2}" y="${h * 0.59}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="44" font-weight="800" fill="rgba(255,255,255,0.18)" letter-spacing="4">${num}</text>` +
        `<text x="${w / 2}" y="${h * 0.67}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="22" font-weight="700" fill="#ffffff">${safeTitle}</text>` +
        `<text x="${w / 2}" y="${h * 0.72}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="14" font-weight="600" fill="#${accent}" letter-spacing="2">${safeTag.toUpperCase()}</text>` +
      `</svg>`
    )
  );
}

function roundedClip(w, h, pct) {
  const t = Math.max(0, Math.min(100, pct)) / 100;
  const short = Math.min(w, h);
  const insetX = (t * (w - short)) / 2;
  const insetY = (t * (h - short)) / 2;
  return `inset(${insetY}px ${insetX}px round ${(t * short) / 2}px)`;
}

export default function FloatingGallery({
  items = [],
  background = 'transparent',
  cardWidth = 220,
  cardHeight = 280,
  rounded = 16,
  speed = 46,
  fade = 14,
  transitionDuration = 0.28,
  style = {},
}) {
  const slotSX = Math.max(1, cardWidth) / DEFAULT_CARD_W;
  const slotSY = Math.max(1, cardHeight) / DEFAULT_CARD_H;

  const rootRef = useRef(null);
  const partsRef = useRef([]);
  const nodesRef = useRef([]);
  const sizeRef = useRef({ w: 0, h: 0 });
  const zoomAnims = useRef([]);
  const [zoomed, setZoomed] = useState(null);
  const zoomedRef = useRef(null);
  zoomedRef.current = zoomed;

  const cfgRef = useRef({ speed, fade, transitionDuration });
  cfgRef.current = { speed, fade, transitionDuration };

  const resolvedItems = items && items.length ? items : LAYOUT.map((_, i) => ({ id: `slot-${i}` }));
  const count = resolvedItems.length;

  const seed = useCallback(() => {
    const { w: W, h: H } = sizeRef.current;
    if (!W || !H) return;
    const responsiveScale = W < 640 ? 0.62 : W < 1024 ? 0.82 : 1;

    partsRef.current = resolvedItems.map((_im, i) => {
      const slot = LAYOUT[i % LAYOUT.length];
      const w = slot.w * slotSX * responsiveScale;
      const h = slot.h * slotSY * responsiveScale;
      const prev = partsRef.current[i];
      return {
        x: Math.max(12, Math.min(W - w - 12, (slot.x / 100) * W - w / 2)),
        y: prev ? prev.y : (slot.y / 100) * H - h / 2,
        z: prev ? prev.z : 0,
        targetZ: prev ? prev.targetZ : 0,
        w,
        h,
        mult: 0.65 + hash01(i) * 0.7,
      };
    });
  }, [count, slotSX, slotSY]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const measure = () => {
      sizeRef.current = { w: root.offsetWidth, h: root.offsetHeight };
      seed();
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    return () => ro.disconnect();
  }, [seed]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let last = performance.now();

    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const { w: W, h: H } = sizeRef.current;
      if (!W || !H) return;

      const cfg = cfgRef.current;
      const drift = prefersReducedMotion ? 0 : (Math.max(0, cfg.speed) / 50) * SPEED_REF;
      const fadePx = (Math.max(0, Math.min(100, cfg.fade)) / 100) * (H / 2);
      const zi = zoomedRef.current;

      for (let i = 0; i < partsRef.current.length; i++) {
        const a = partsRef.current[i];
        const node = nodesRef.current[i];
        if (!node) continue;

        const frozen = zi === i;

        if (!frozen && drift > 0) {
          a.y += drift * a.mult * dt;
          const span = H + a.h;
          if (a.y > H) a.y -= span;
          else if (a.y < -a.h) a.y += span;
        }

        const targetZ = frozen ? 1 : 0;
        if (a.targetZ !== targetZ) {
          a.targetZ = targetZ;
          if (zoomAnims.current[i]) zoomAnims.current[i].kill();
          zoomAnims.current[i] = gsap.to(a, {
            z: targetZ,
            duration: cfg.transitionDuration,
            ease: 'power2.out',
            onComplete: () => {
              zoomAnims.current[i] = null;
            },
          });
        }

        const z = a.z;
        const px = a.x + ((W - a.w) / 2 - a.x) * z;
        const py = a.y + ((H - a.h) / 2 - a.y) * z;
        const fit = Math.min(
          ZOOM,
          (W * ZOOM_FIT) / Math.max(1, a.w),
          (H * ZOOM_FIT) / Math.max(1, a.h)
        );
        const s = 1 + (fit - 1) * z;

        node.style.width = `${a.w}px`;
        node.style.height = `${a.h}px`;
        node.style.clipPath = roundedClip(a.w, a.h, rounded);
        node.style.transform = `translate3d(${px}px, ${py}px, 0) scale(${s})`;
        node.style.zIndex = z > 0.001 ? '40' : '1';

        if (fadePx > 0) {
          const cy = a.y + a.h / 2;
          const edge = Math.min(cy, H - cy);
          const o = Math.max(0, Math.min(1, edge / fadePx));
          node.style.opacity = `${o + (1 - o) * z}`;
        } else {
          node.style.opacity = '1';
        }
      }
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      zoomAnims.current.forEach((tween) => tween && tween.kill());
    };
  }, [rounded]);

  return (
    <div
      ref={rootRef}
      onClick={() => {
        if (zoomed !== null) setZoomed(null);
      }}
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
        background,
        isolation: 'isolate',
        touchAction: 'pan-y',
        ...style,
      }}
    >
      {resolvedItems.map((im, i) => {
        const slot = LAYOUT[i % LAYOUT.length];
        const isZoom = zoomed === i;
        const link = im.link || '';
        const hasVideo = Boolean(im.videoSrc);
        const imgSrc =
          im.src ||
          buildPlaceholderDataUri(i, im.title, im.tag, slot.w * 3, slot.h * 3);

        const activate = (e) => {
          e?.stopPropagation();
          if (isZoom && link) {
            window.open(link, '_blank', 'noopener,noreferrer');
            return;
          }
          if (zoomed !== null) {
            setZoomed(null);
            return;
          }
          setZoomed(i);
        };

        return (
          <div
            key={im.id || i}
            ref={(n) => {
              nodesRef.current[i] = n;
            }}
            onClick={activate}
            role="button"
            tabIndex={0}
            aria-pressed={isZoom}
            aria-label={im.title || `Portfolio slot ${i + 1}`}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                activate(e);
              }
            }}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: slot.w * slotSX,
              height: slot.h * slotSY,
              clipPath: roundedClip(slot.w * slotSX, slot.h * slotSY, rounded),
              cursor: 'pointer',
              userSelect: 'none',
              background: '#121216',
              filter: isZoom
                ? 'drop-shadow(0 30px 45px rgba(0,0,0,0.65))'
                : 'drop-shadow(0 12px 20px rgba(0,0,0,0.4))',
              willChange: 'transform',
            }}
          >
            {hasVideo ? (
              <video
                src={im.videoSrc}
                poster={im.poster || undefined}
                autoPlay
                muted
                loop
                playsInline
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  display: 'block',
                  pointerEvents: 'none',
                }}
              />
            ) : (
              <img
                src={imgSrc}
                alt={im.title || ''}
                draggable={false}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  display: 'block',
                  pointerEvents: 'none',
                }}
              />
            )}

            {/* Hover / Zoom Caption Overlay */}
            <div
              className={`absolute inset-x-0 bottom-0 p-3.5 bg-gradient-to-t from-black/90 via-black/45 to-transparent transition-opacity duration-200 pointer-events-none ${
                isZoom ? 'opacity-100' : 'opacity-0 hover:opacity-100'
              }`}
            >
              {im.tag && (
                <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D94F3D]">
                  {im.tag}
                </div>
              )}
              {im.title && (
                <div className="text-xs sm:text-sm font-bold text-white mt-0.5 truncate">
                  {im.title}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

FloatingGallery.displayName = 'FloatingGallery';
