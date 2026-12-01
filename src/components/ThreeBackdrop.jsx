import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { gsap } from '../lib/gsap';
import {
  SCRIBBLE_CONSTANTS,
  SCRIBBLE_FRAGMENT_SHADER,
  SCRIBBLE_VERTEX_SHADER,
} from '../lib/scribbleShader';

const DESKTOP_LAYERS = [
  { z: -1.45, scale: 1.22, x: -0.22, y: 0.14, rot: -0.05, baseOpacity: 0.06 },
  { z: -0.75, scale: 1.1, x: 0.16, y: -0.1, rot: 0.035, baseOpacity: 0.08 },
  { z: 0.0, scale: 1.0, x: -0.04, y: 0.02, rot: -0.02, baseOpacity: 0.11 },
  { z: 0.55, scale: 0.92, x: 0.12, y: 0.07, rot: 0.025, baseOpacity: 0.13 },
  { z: 0.95, scale: 0.85, x: -0.08, y: -0.05, rot: -0.015, baseOpacity: 0.15 },
];

const MOBILE_LAYERS = [
  { z: -0.9, scale: 1.12, x: -0.1, y: 0.08, rot: -0.04, baseOpacity: 0.08 },
  { z: 0.0, scale: 1.0, x: 0.04, y: -0.02, rot: 0.02, baseOpacity: 0.11 },
  { z: 0.7, scale: 0.88, x: -0.05, y: -0.05, rot: -0.015, baseOpacity: 0.14 },
];

function readAccentRgb() {
  if (typeof document === 'undefined') return [216 / 255, 80 / 255, 63 / 255];
  const raw = getComputedStyle(document.documentElement)
    .getPropertyValue('--c-accent')
    .trim();
  const parts = raw.split(/\s+/).map(Number);
  if (parts.length === 3 && parts.every((n) => !Number.isNaN(n))) {
    return [parts[0] / 255, parts[1] / 255, parts[2] / 255];
  }
  return [216 / 255, 80 / 255, 63 / 255];
}

/**
 * ThreeBackdrop — Single WebGL canvas rendering:
 * Toned-down layered scribble planes (max 0.15 opacity, normal blending, scroll fade to ~0%).
 * Reads --c-accent from CSS at runtime and updates uniforms on data-theme changes.
 */
export default function ThreeBackdrop({ theme = 'dark' }) {
  const mountRef = useRef(null);
  const [fallbackMode, setFallbackMode] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) {
      setFallbackMode(true);
      return;
    }

    const onMotionChange = (e) => {
      if (e.matches) setFallbackMode(true);
    };
    motionQuery.addEventListener('change', onMotionChange);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setFallbackMode(true);
      motionQuery.removeEventListener('change', onMotionChange);
      return;
    }

    if (!renderer.getContext()) {
      renderer.dispose();
      setFallbackMode(true);
      motionQuery.removeEventListener('change', onMotionChange);
      return;
    }

    let disposed = false;
    const width = container.clientWidth || window.innerWidth || 1;
    const height = container.clientHeight || window.innerHeight || 1;
    const isMobile = width < 768 || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
    const maxDpr = isMobile
      ? SCRIBBLE_CONSTANTS.maxPixelRatioMobile
      : SCRIBBLE_CONSTANTS.maxPixelRatioDesktop;
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);

    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 50);
    camera.position.set(0, 0, 6.2);

    const scribbleGroup = new THREE.Group();
    scene.add(scribbleGroup);

    const [ar, ag, ab] = readAccentRgb();
    const accentVec = new THREE.Vector3(ar, ag, ab);
    const resolutionVec = new THREE.Vector2(width, height);

    const layerConfigs = width < 768 ? MOBILE_LAYERS : DESKTOP_LAYERS;
    const layerMeshes = [];
    const layerMaterials = [];
    const layerGeometries = [];
    let scribbleTexture = null;

    const getBasePlaneSize = (aspectRatio = 631 / 363) => {
      const dist = camera.position.z;
      const visibleHeight = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * dist;
      const visibleWidth = visibleHeight * (width / Math.max(height, 1));
      const planeW = Math.min(visibleWidth * 0.7, 6.4);
      const planeH = planeW / aspectRatio;
      return { planeW, planeH };
    };

    const textureLoader = new THREE.TextureLoader();
    textureLoader.load(
      SCRIBBLE_CONSTANTS.texturePath,
      (tex) => {
        if (disposed) {
          tex.dispose();
          return;
        }
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.wrapS = THREE.ClampToEdgeWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        scribbleTexture = tex;

        const imgAspect =
          tex.image && tex.image.width && tex.image.height
            ? tex.image.width / tex.image.height
            : 631 / 363;
        const { planeW, planeH } = getBasePlaneSize(imgAspect);

        layerConfigs.forEach((cfg, idx) => {
          const geo = new THREE.PlaneGeometry(planeW * cfg.scale, planeH * cfg.scale, 12, 6);
          const mat = new THREE.ShaderMaterial({
            vertexShader: SCRIBBLE_VERTEX_SHADER,
            fragmentShader: SCRIBBLE_FRAGMENT_SHADER,
            transparent: true,
            depthWrite: false,
            blending: THREE.NormalBlending,
            uniforms: {
              uTexture: { value: tex },
              uAccent: { value: accentVec },
              uProgress: { value: 0 },
              uTime: { value: 0 },
              uJitterMix: { value: 0 },
              uJitterPx: { value: SCRIBBLE_CONSTANTS.jitterAmplitudePx },
              uJitterFps: { value: SCRIBBLE_CONSTANTS.jitterFps },
              uResolution: { value: resolutionVec },
              uScrollHandoff: { value: 0 },
              uScrollStretchX: { value: SCRIBBLE_CONSTANTS.scrollStretchX },
              uScrollOpacity: {
                value: SCRIBBLE_CONSTANTS.scrollTargetOpacity * (0.65 + idx * 0.08),
              },
              uBaseOpacity: { value: cfg.baseOpacity },
              uLayerSeed: { value: idx + 1.0 },
            },
          });

          const mesh = new THREE.Mesh(geo, mat);
          mesh.position.set(cfg.x, cfg.y, cfg.z);
          mesh.rotation.z = cfg.rot;
          mesh.renderOrder = idx;
          scribbleGroup.add(mesh);

          layerGeometries.push(geo);
          layerMaterials.push(mat);
          layerMeshes.push(mesh);
        });

        if (tex.image) {
          // particle system removed
        }

        maybeStartDrawOn();
        renderOnce();
      },
      undefined,
      () => {
        if (!disposed) setFallbackMode(true);
      }
    );

    // Update uAccent uniform when data-theme changes (no scene rebuild)
    const themeObserver = new MutationObserver(() => {
      const [r, g, b] = readAccentRgb();
      accentVec.set(r, g, b);
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    // Scroll exit: move background logo left past viewport edge and fade to 0
    const scrollState = { handoff: 0 };
    const heroEl = document.getElementById('home');
    let gsapCtx = null;
    if (heroEl) {
      gsapCtx = gsap.context(() => {
        gsap.fromTo(
          scrollState,
          { handoff: 0 },
          {
            handoff: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: heroEl,
              start: SCRIBBLE_CONSTANTS.scrollStart,
              end: SCRIBBLE_CONSTANTS.scrollEnd,
              scrub: true,
              invalidateOnRefresh: true,
            },
          }
        );

        gsap.fromTo(
          container,
          { xPercent: 0, opacity: 1 },
          {
            xPercent: -105,
            opacity: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: heroEl,
              start: SCRIBBLE_CONSTANTS.scrollStart,
              end: SCRIBBLE_CONSTANTS.scrollEnd,
              scrub: true,
              invalidateOnRefresh: true,
            },
          }
        );
      }, container);
    }

    let drawStarted = false;
    let drawStartMs = 0;
    let isVisible = !document.hidden;
    let isInViewport = true;
    let rafId = 0;
    const clock = new THREE.Clock();

    const startDrawOn = () => {
      if (drawStarted || disposed) return;
      drawStarted = true;
      drawStartMs = performance.now();
      scheduleLoop();
    };

    const maybeStartDrawOn = () => {
      if (!document.getElementById('loading-overlay')) {
        startDrawOn();
      }
    };

    window.addEventListener('trigger-blob-reveal', startDrawOn);
    const safetyTimer = window.setTimeout(startDrawOn, 4300);

    const onResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || window.innerWidth || 1;
      const h = container.clientHeight || window.innerHeight || 1;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const nextDpr = Math.min(
        window.devicePixelRatio || 1,
        w < 768 ? SCRIBBLE_CONSTANTS.maxPixelRatioMobile : SCRIBBLE_CONSTANTS.maxPixelRatioDesktop
      );
      renderer.setPixelRatio(nextDpr);
      renderer.setSize(w, h);
      resolutionVec.set(w, h);
      renderOnce();
    };

    const onVisibilityChange = () => {
      isVisible = !document.hidden;
      if (isVisible) {
        scheduleLoop();
      } else if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isInViewport = entries.some((entry) => entry.isIntersecting);
        if (isInViewport && isVisible) {
          scheduleLoop();
        } else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0 }
    );
    intersectionObserver.observe(container);

    const onContextLost = (e) => {
      e.preventDefault();
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      setFallbackMode(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVisibilityChange);

    const updateScene = (nowMs) => {
      const elapsed = clock.getElapsedTime();
      const handoff = scrollState.handoff;
      scribbleGroup.position.x = handoff * SCRIBBLE_CONSTANTS.scrollDriftLeft * 4.2;

      const drawElapsedSec = drawStarted ? (nowMs - drawStartMs) / 1000 : 0;

      layerMeshes.forEach((mesh, idx) => {
        const cfg = layerConfigs[idx];
        const mat = layerMaterials[idx];
        const delay = idx * SCRIBBLE_CONSTANTS.drawStaggerSec;
        const raw = drawStarted
          ? Math.max(0, Math.min(1, (drawElapsedSec - delay) / SCRIBBLE_CONSTANTS.drawDurationSec))
          : 0;
        const eased = 1 - (1 - raw) * (1 - raw);
        const jitterMix = raw > 0.85 ? (raw - 0.85) / 0.15 : 0;

        mesh.position.y = cfg.y + Math.sin(elapsed * 0.22 + idx * 1.15) * 0.04;
        mesh.position.z = cfg.z + Math.cos(elapsed * 0.18 + idx * 0.9) * 0.05;

        mat.uniforms.uProgress.value = eased;
        mat.uniforms.uTime.value = elapsed;
        mat.uniforms.uJitterMix.value = jitterMix;
        mat.uniforms.uScrollHandoff.value = handoff;
      });
    };

    function renderOnce() {
      if (disposed) return;
      updateScene(performance.now());
      renderer.render(scene, camera);
    }

    const renderLoop = (nowMs) => {
      rafId = 0;
      if (disposed || !isVisible || !isInViewport) return;
      updateScene(nowMs);
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(renderLoop);
    };

    function scheduleLoop() {
      if (disposed || rafId || !isVisible || !isInViewport) return;
      rafId = requestAnimationFrame(renderLoop);
    }

    renderOnce();
    scheduleLoop();

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      window.clearTimeout(safetyTimer);
      motionQuery.removeEventListener('change', onMotionChange);
      window.removeEventListener('trigger-blob-reveal', startDrawOn);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      intersectionObserver.disconnect();
      themeObserver.disconnect();
      gsapCtx?.revert();

      layerGeometries.forEach((geo) => geo.dispose());
      layerMaterials.forEach((mat) => mat.dispose());
      scribbleTexture?.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (fallbackMode) {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 w-full h-screen -z-10 pointer-events-none overflow-hidden flex items-center justify-center"
      >
        <img
          src={SCRIBBLE_CONSTANTS.texturePath}
          alt=""
          className="w-[65vw] max-w-xl h-auto object-contain opacity-[0.14] select-none"
        />
      </div>
    );
  }

  return (
    <div
      data-hero-bg-wrap
      ref={mountRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-screen -z-10 pointer-events-none overflow-hidden"
    />
  );
}
