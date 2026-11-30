import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { gsap } from '../lib/gsap';
import {
  PARTICLE_FRAGMENT_SHADER,
  PARTICLE_VERTEX_SHADER,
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
 * ThreeBackdrop — Single WebGL canvas combining:
 * 1. Toned-down layered scribble planes (max 0.15 opacity, normal blending, scroll fade to ~8%).
 * 2. Interactive particle disintegration logo sampled from /mark-twelve-scribble.png.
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

    let particleGeometry = null;
    let particleMaterial = null;
    let particlePoints = null;
    const logoPlaneZ = 1.25;
    let logoWorldW = 2.6;
    let logoWorldH = 1.5;

    const getBasePlaneSize = (aspectRatio = 631 / 363) => {
      const dist = camera.position.z;
      const visibleHeight = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * dist;
      const visibleWidth = visibleHeight * (width / Math.max(height, 1));
      const planeW = Math.min(visibleWidth * 0.7, 6.4);
      const planeH = planeW / aspectRatio;
      return { planeW, planeH };
    };

    const buildParticlesFromImage = (img) => {
      const cap =
        width < 768
          ? SCRIBBLE_CONSTANTS.maxParticlesMobile
          : SCRIBBLE_CONSTANTS.maxParticlesDesktop;

      const sampleW = 240;
      const imgAspect = img.width && img.height ? img.width / img.height : 631 / 363;
      const sampleH = Math.max(1, Math.round(sampleW / imgAspect));

      const offscreen = document.createElement('canvas');
      offscreen.width = sampleW;
      offscreen.height = sampleH;
      const ctx2d = offscreen.getContext('2d', { willReadFrequently: true });
      if (!ctx2d) return;

      ctx2d.drawImage(img, 0, 0, sampleW, sampleH);
      const { data } = ctx2d.getImageData(0, 0, sampleW, sampleH);

      const candidates = [];
      for (let y = 0; y < sampleH; y++) {
        for (let x = 0; x < sampleW; x++) {
          const alpha = data[(y * sampleW + x) * 4 + 3];
          if (alpha > 40) {
            candidates.push([x / sampleW - 0.5, 0.5 - y / sampleH]);
          }
        }
      }

      if (!candidates.length) return;

      const count = Math.min(cap, candidates.length);
      const positions = new Float32Array(count * 3);
      const seeds = new Float32Array(count * 3);

      logoWorldW = width < 768 ? 2.15 : 2.9;
      logoWorldH = logoWorldW / imgAspect;

      const stride = candidates.length / count;
      for (let i = 0; i < count; i++) {
        const idx = Math.min(candidates.length - 1, Math.floor(i * stride));
        const [nx, ny] = candidates[idx];
        positions[i * 3] = nx * logoWorldW;
        positions[i * 3 + 1] = ny * logoWorldH;
        positions[i * 3 + 2] = logoPlaneZ;

        seeds[i * 3] = Math.random();
        seeds[i * 3 + 1] = Math.random();
        seeds[i * 3 + 2] = Math.random();
      }

      particleGeometry = new THREE.BufferGeometry();
      particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      particleGeometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 3));

      particleMaterial = new THREE.ShaderMaterial({
        vertexShader: PARTICLE_VERTEX_SHADER,
        fragmentShader: PARTICLE_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        blending: THREE.NormalBlending,
        uniforms: {
          uTime: { value: 0 },
          uPointer: { value: new THREE.Vector3(0, 0, logoPlaneZ) },
          uHover: { value: 0 },
          uAccent: { value: accentVec },
          uPixelRatio: { value: dpr },
          uLogoHeight: { value: logoWorldH },
          uScatterRadius: { value: SCRIBBLE_CONSTANTS.particleScatterRadius },
          uMaxDispRatio: { value: SCRIBBLE_CONSTANTS.particleScatterMaxRatio },
          uScrollFade: { value: 1 },
        },
      });

      particlePoints = new THREE.Points(particleGeometry, particleMaterial);
      particlePoints.renderOrder = 20;
      scene.add(particlePoints);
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
          buildParticlesFromImage(tex.image);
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

    // Pointer unprojection onto logoPlaneZ
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(99, 99);
    const targetPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -logoPlaneZ);
    const pointerWorld = new THREE.Vector3(0, 0, logoPlaneZ);
    const hoverState = { value: 0 };
    let isPointerOverLogo = false;
    let hoverTween = null;

    const setHoverTarget = (over) => {
      if (over === isPointerOverLogo) return;
      isPointerOverLogo = over;
      if (hoverTween) hoverTween.kill();
      hoverTween = gsap.to(hoverState, {
        value: over ? 1 : 0,
        duration: over
          ? SCRIBBLE_CONSTANTS.hoverInDurationSec
          : SCRIBBLE_CONSTANTS.hoverOutDurationSec,
        ease: over ? 'mtOut' : 'mtInOut',
      });
    };

    const onPointerMove = (e) => {
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      pointerNdc.set((e.clientX / w) * 2 - 1, -(e.clientY / h) * 2 + 1);
      raycaster.setFromCamera(pointerNdc, camera);
      if (raycaster.ray.intersectPlane(targetPlane, pointerWorld)) {
        const insideX = Math.abs(pointerWorld.x) <= logoWorldW * 0.62;
        const insideY = Math.abs(pointerWorld.y) <= logoWorldH * 0.72;
        setHoverTarget(insideX && insideY);
      }
    };

    const onPointerLeave = () => setHoverTarget(false);

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', onPointerLeave, { passive: true });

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
      if (particleMaterial) {
        particleMaterial.uniforms.uPixelRatio.value = nextDpr;
      }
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

      if (particleMaterial) {
        particleMaterial.uniforms.uTime.value = elapsed;
        particleMaterial.uniforms.uPointer.value.copy(pointerWorld);
        particleMaterial.uniforms.uHover.value = hoverState.value;
        particleMaterial.uniforms.uScrollFade.value = Math.max(0, 1 - handoff);
      }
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
      if (hoverTween) hoverTween.kill();
      motionQuery.removeEventListener('change', onMotionChange);
      window.removeEventListener('trigger-blob-reveal', startDrawOn);
      window.removeEventListener('pointermove', onPointerMove);
      document.documentElement.removeEventListener('mouseleave', onPointerLeave);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      intersectionObserver.disconnect();
      themeObserver.disconnect();
      gsapCtx?.revert();

      layerGeometries.forEach((geo) => geo.dispose());
      layerMaterials.forEach((mat) => mat.dispose());
      particleGeometry?.dispose();
      particleMaterial?.dispose();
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
