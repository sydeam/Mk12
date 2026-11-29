import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  GRAIN_FRAGMENT_SHADER,
  GRAIN_VERTEX_SHADER,
  SCRIBBLE_CONSTANTS,
  SCRIBBLE_FRAGMENT_SHADER,
  SCRIBBLE_VERTEX_SHADER,
} from '../lib/scribbleShader';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const LAYER_CONFIGS = [
  { z: -1.45, scale: 1.24, x: -0.22, y: 0.14, rot: -0.055, baseOpacity: 0.14 },
  { z: -0.75, scale: 1.12, x: 0.16, y: -0.1, rot: 0.04, baseOpacity: 0.2 },
  { z: 0.0, scale: 1.0, x: -0.05, y: 0.02, rot: -0.02, baseOpacity: 0.28 },
  { z: 0.55, scale: 0.92, x: 0.12, y: 0.08, rot: 0.03, baseOpacity: 0.36 },
  { z: 1.05, scale: 0.84, x: -0.1, y: -0.06, rot: -0.015, baseOpacity: 0.44 },
];

/**
 * ThreeBackdrop — Single WebGL canvas rendering 5 depth-layered hand-drawn
 * #d8503f crayon scribble strokes with load draw-on, stepped hand-jitter,
 * pointer red-only radial brightening, ScrollTrigger handoff behind MARK MADE,
 * and subtle 4% film/paper grain. Falls back cleanly on WebGL failure or reduced motion.
 */
export default function ThreeBackdrop({ theme = 'dark' }) {
  const mountRef = useRef(null);
  const themeRef = useRef(theme);
  themeRef.current = theme;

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

    const gl = renderer.getContext();
    if (!gl) {
      renderer.dispose();
      setFallbackMode(true);
      motionQuery.removeEventListener('change', onMotionChange);
      return;
    }

    let disposed = false;
    const width = container.clientWidth || window.innerWidth || 1;
    const height = container.clientHeight || window.innerHeight || 1;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, SCRIBBLE_CONSTANTS.maxPixelRatio));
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

    const markColor = new THREE.Vector3(0xd8 / 255, 0x50 / 255, 0x3f / 255);
    const markBright = new THREE.Vector3(0xf0 / 255, 0x6a / 255, 0x58 / 255);
    const resolutionVec = new THREE.Vector2(width, height);
    const pointerUv = new THREE.Vector2(0.5, 0.5);
    const pointerTilt = { x: 0, y: 0, tx: 0, ty: 0, active: 0, targetActive: 0 };

    // Dedicated full-viewport 4% paper/film grain pass
    const grainGeo = new THREE.PlaneGeometry(2, 2);
    const grainMat = new THREE.ShaderMaterial({
      vertexShader: GRAIN_VERTEX_SHADER,
      fragmentShader: GRAIN_FRAGMENT_SHADER,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uGrainOpacity: { value: SCRIBBLE_CONSTANTS.grainOpacity },
        uResolution: { value: resolutionVec },
        uLightTheme: { value: themeRef.current === 'light' ? 1 : 0 },
      },
    });
    const grainMesh = new THREE.Mesh(grainGeo, grainMat);
    grainMesh.frustumCulled = false;
    grainMesh.renderOrder = 10;
    scene.add(grainMesh);

    const layerMeshes = [];
    const layerMaterials = [];
    const layerGeometries = [];
    let scribbleTexture = null;

    const getBasePlaneSize = (aspectRatio = 631 / 363) => {
      const dist = camera.position.z;
      const visibleHeight = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * dist;
      const visibleWidth = visibleHeight * (width / Math.max(height, 1));
      const planeW = Math.min(visibleWidth * 0.72, 6.8);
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

        LAYER_CONFIGS.forEach((cfg, idx) => {
          const geo = new THREE.PlaneGeometry(planeW * cfg.scale, planeH * cfg.scale, 16, 8);
          const mat = new THREE.ShaderMaterial({
            vertexShader: SCRIBBLE_VERTEX_SHADER,
            fragmentShader: SCRIBBLE_FRAGMENT_SHADER,
            transparent: true,
            depthWrite: false,
            uniforms: {
              uTexture: { value: tex },
              uColor: { value: markColor },
              uBrightColor: { value: markBright },
              uProgress: { value: 0 },
              uTime: { value: 0 },
              uJitterMix: { value: 0 },
              uJitterPx: { value: SCRIBBLE_CONSTANTS.jitterAmplitudePx },
              uJitterFps: { value: SCRIBBLE_CONSTANTS.jitterFps },
              uResolution: { value: resolutionVec },
              uPointer: { value: pointerUv },
              uPointerActive: { value: 0 },
              uPointerRadius: { value: SCRIBBLE_CONSTANTS.pointerRadius },
              uPointerBrighten: { value: SCRIBBLE_CONSTANTS.pointerBrightenStrength },
              uScrollHandoff: { value: 0 },
              uScrollStretchX: { value: SCRIBBLE_CONSTANTS.scrollStretchX },
              uScrollOpacity: {
                value: SCRIBBLE_CONSTANTS.scrollTargetOpacity * (0.55 + idx * 0.14),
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

        maybeStartDrawOn();
        requestRenderOnce();
      },
      undefined,
      () => {
        if (!disposed) setFallbackMode(true);
      }
    );

    // State for animation loop, idle pause, and scroll handoff
    const scrollState = { handoff: 0 };
    let drawStarted = false;
    let drawStartMs = 0;
    let drawCompleted = false;
    let isVisible = !document.hidden;
    let isInViewport = true;
    let isIdlePaused = false;
    let lastInteractionMs = performance.now();
    let rafId = 0;
    let lastFrameMs = 0;
    const minFrameDelta = 1000 / SCRIBBLE_CONSTANTS.maxFps;
    const clock = new THREE.Clock();

    const markActive = () => {
      lastInteractionMs = performance.now();
      if (isIdlePaused) {
        isIdlePaused = false;
        scheduleLoop();
      }
    };

    const startDrawOn = () => {
      if (drawStarted || disposed) return;
      drawStarted = true;
      drawStartMs = performance.now();
      markActive();
      scheduleLoop();
    };

    const maybeStartDrawOn = () => {
      const overlay = document.getElementById('loading-overlay');
      if (!overlay) {
        startDrawOn();
      }
    };

    const onRevealEvent = () => startDrawOn();
    window.addEventListener('trigger-blob-reveal', onRevealEvent);
    const safetyTimer = window.setTimeout(startDrawOn, 4300);

    // ScrollTrigger handoff as user leaves #home Hero into #mark-made
    let gsapCtx = null;
    const scrollerEl = document.getElementById('landing-view');
    const heroEl = document.getElementById('home');
    if (scrollerEl && heroEl) {
      gsapCtx = gsap.context(() => {
        gsap.to(scrollState, {
          handoff: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: heroEl,
            scroller: scrollerEl,
            start: SCRIBBLE_CONSTANTS.scrollStart,
            end: SCRIBBLE_CONSTANTS.scrollEnd,
            scrub: SCRIBBLE_CONSTANTS.scrollScrub,
            invalidateOnRefresh: true,
            onUpdate: () => {
              markActive();
              requestRenderOnce();
            },
          },
        });
      });
    }

    const onPointerMove = (e) => {
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      pointerTilt.tx = (e.clientX / w - 0.5) * 2;
      pointerTilt.ty = (e.clientY / h - 0.5) * 2;
      pointerTilt.targetActive = 1;
      pointerUv.set(e.clientX / w, 1 - e.clientY / h);
      markActive();
    };

    const onPointerLeave = () => {
      pointerTilt.targetActive = 0;
    };

    const onScrollActivity = () => markActive();

    const onResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || window.innerWidth || 1;
      const h = container.clientHeight || window.innerHeight || 1;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, SCRIBBLE_CONSTANTS.maxPixelRatio));
      renderer.setSize(w, h);
      resolutionVec.set(w, h);
      const responsiveScale = Math.min(1, Math.max(0.68, (w / Math.max(h, 1)) * 0.92));
      scribbleGroup.scale.setScalar(responsiveScale);
      markActive();
      requestRenderOnce();
    };

    const onVisibilityChange = () => {
      isVisible = !document.hidden;
      if (isVisible) {
        markActive();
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

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', onPointerLeave, { passive: true });
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVisibilityChange);
    if (scrollerEl) scrollerEl.addEventListener('scroll', onScrollActivity, { passive: true });
    scribbleGroup.scale.setScalar(Math.min(1, Math.max(0.68, (width / Math.max(height, 1)) * 0.92)));

    const updateSceneState = (nowMs) => {
      const elapsed = clock.getElapsedTime();
      grainMat.uniforms.uTime.value = elapsed;
      grainMat.uniforms.uLightTheme.value = themeRef.current === 'light' ? 1 : 0;

      pointerTilt.x += (pointerTilt.tx - pointerTilt.x) * 0.06;
      pointerTilt.y += (pointerTilt.ty - pointerTilt.y) * 0.06;
      pointerTilt.active += (pointerTilt.targetActive - pointerTilt.active) * 0.08;

      const handoff = scrollState.handoff;
      scribbleGroup.rotation.y = pointerTilt.x * SCRIBBLE_CONSTANTS.pointerTiltY * (1 - handoff * 0.5);
      scribbleGroup.rotation.x = -pointerTilt.y * SCRIBBLE_CONSTANTS.pointerTiltX * (1 - handoff * 0.5);
      scribbleGroup.position.x = handoff * SCRIBBLE_CONSTANTS.scrollDriftLeft * 4.5;

      let allDrawn = layerMeshes.length > 0;
      const drawElapsedSec = drawStarted ? (nowMs - drawStartMs) / 1000 : 0;

      layerMeshes.forEach((mesh, idx) => {
        const cfg = LAYER_CONFIGS[idx];
        const mat = layerMaterials[idx];
        const layerDelay = idx * SCRIBBLE_CONSTANTS.drawStaggerSec;
        const rawProgress = drawStarted
          ? Math.max(0, Math.min(1, (drawElapsedSec - layerDelay) / SCRIBBLE_CONSTANTS.drawDurationSec))
          : 0;
        // Ease-out quad for organic crayon sweep
        const easedProgress = 1 - (1 - rawProgress) * (1 - rawProgress);
        if (rawProgress < 1) allDrawn = false;

        const jitterMix = rawProgress > 0.85 ? (rawProgress - 0.85) / 0.15 : 0;

        // Calm depth float + pointer depth parallax push
        const depthFactor = (idx - 2) * 0.35;
        const floatY = Math.sin(elapsed * 0.45 + idx * 1.15) * 0.055;
        const floatZ = Math.cos(elapsed * 0.38 + idx * 0.9) * 0.07;

        mesh.position.x =
          cfg.x + pointerTilt.x * depthFactor * SCRIBBLE_CONSTANTS.pointerDepthPush;
        mesh.position.y =
          cfg.y + floatY - pointerTilt.y * depthFactor * SCRIBBLE_CONSTANTS.pointerDepthPush * 0.7;
        mesh.position.z =
          cfg.z + floatZ - pointerTilt.active * depthFactor * 0.12;

        mat.uniforms.uProgress.value = easedProgress;
        mat.uniforms.uTime.value = elapsed;
        mat.uniforms.uJitterMix.value = jitterMix;
        mat.uniforms.uPointerActive.value = pointerTilt.active;
        mat.uniforms.uScrollHandoff.value = handoff;
      });

      if (drawStarted && allDrawn) {
        drawCompleted = true;
      }
    };

    function requestRenderOnce() {
      if (disposed) return;
      updateSceneState(performance.now());
      renderer.render(scene, camera);
    }

    const renderLoop = (nowMs) => {
      rafId = 0;
      if (disposed || !isVisible || !isInViewport) return;

      if (drawCompleted && nowMs - lastInteractionMs > SCRIBBLE_CONSTANTS.idleTimeoutMs) {
        isIdlePaused = true;
        return;
      }

      if (nowMs - lastFrameMs >= minFrameDelta - 0.5) {
        lastFrameMs = nowMs;
        updateSceneState(nowMs);
        renderer.render(scene, camera);
      }

      rafId = requestAnimationFrame(renderLoop);
    };

    function scheduleLoop() {
      if (disposed || rafId || !isVisible || !isInViewport || isIdlePaused) return;
      rafId = requestAnimationFrame(renderLoop);
    }

    requestRenderOnce();
    scheduleLoop();

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      window.clearTimeout(safetyTimer);
      motionQuery.removeEventListener('change', onMotionChange);
      window.removeEventListener('trigger-blob-reveal', onRevealEvent);
      window.removeEventListener('pointermove', onPointerMove);
      document.documentElement.removeEventListener('mouseleave', onPointerLeave);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (scrollerEl) scrollerEl.removeEventListener('scroll', onScrollActivity);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      intersectionObserver.disconnect();
      if (gsapCtx) gsapCtx.revert();

      layerGeometries.forEach((geo) => geo.dispose());
      layerMaterials.forEach((mat) => mat.dispose());
      if (scribbleTexture) scribbleTexture.dispose();
      grainGeo.dispose();
      grainMat.dispose();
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
          className="w-[72vw] max-w-2xl h-auto object-contain opacity-[0.14] select-none"
        />
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-screen -z-10 pointer-events-none overflow-hidden"
    />
  );
}
