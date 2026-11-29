/**
 * scribbleShader.js — Shaders & constants for the toned-down layered planes
 * and the interactive particle disintegration logo in ThreeBackdrop.
 * All accent colors are read from --c-accent at runtime.
 */

export const SCRIBBLE_CONSTANTS = {
  texturePath: '/mark-twelve-scribble.png',
  drawDurationSec: 2.2,
  drawStaggerSec: 0.15,
  jitterAmplitudePx: 1.2,
  jitterFps: 10.0,
  scrollStart: 'top top',
  scrollEnd: 'bottom top',
  scrollTargetOpacity: 0.08,
  scrollStretchX: 1.48,
  scrollDriftLeft: -0.32,
  maxPixelRatioDesktop: 2,
  maxPixelRatioMobile: 1.5,
  maxParticlesDesktop: 12000,
  maxParticlesMobile: 4000,
  particleScatterRadius: 1.35,
  particleScatterMaxRatio: 0.6, // max displacement ≈ 0.6 of logo height
  hoverInDurationSec: 0.4,
  hoverOutDurationSec: 0.9,
};

export const SCRIBBLE_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;

  uniform float uScrollHandoff;
  uniform float uScrollStretchX;

  void main() {
    vUv = uv;
    vec3 pos = position;
    pos.x *= mix(1.0, uScrollStretchX, uScrollHandoff);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

export const SCRIBBLE_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform sampler2D uTexture;
  uniform vec3 uAccent;
  uniform float uProgress;
  uniform float uTime;
  uniform float uJitterMix;
  uniform float uJitterPx;
  uniform float uJitterFps;
  uniform vec2 uResolution;
  uniform float uScrollHandoff;
  uniform float uScrollOpacity;
  uniform float uBaseOpacity;
  uniform float uLayerSeed;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float valueNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
      mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  void main() {
    float steppedTime = floor(uTime * uJitterFps) / uJitterFps;
    vec2 pxToUv = vec2(uJitterPx) / max(uResolution, vec2(1.0));

    float jx = (valueNoise(vUv * 5.0 + vec2(steppedTime * 1.3, uLayerSeed * 3.1)) - 0.5) * 2.0;
    float jy = (valueNoise(vUv * 5.0 + vec2(uLayerSeed * 4.7, steppedTime * 1.7)) - 0.5) * 2.0;
    vec2 jitteredUv = clamp(vUv + vec2(jx, jy) * pxToUv * uJitterMix, 0.0, 1.0);

    vec4 tex = texture2D(uTexture, jitteredUv);
    if (tex.a < 0.015) discard;

    float tooth = valueNoise(vUv * vec2(130.0, 100.0) + uLayerSeed * 11.0);
    float front = mix(-0.15, 1.15, clamp(uProgress, 0.0, 1.0));
    float ragged = vUv.x + (tooth - 0.5) * 0.1;
    float drawMask = 1.0 - smoothstep(front - 0.05, front + 0.02, ragged);

    float targetAlpha = mix(uBaseOpacity, uScrollOpacity, uScrollHandoff);
    float alpha = tex.a * drawMask * targetAlpha;
    if (alpha < 0.003) discard;

    gl_FragColor = vec4(uAccent, clamp(alpha, 0.0, 0.15));
  }
`;

export const PARTICLE_VERTEX_SHADER = /* glsl */ `
  attribute vec3 aSeed;

  varying float vAlpha;

  uniform float uTime;
  uniform vec3 uPointer;
  uniform float uHover;
  uniform float uPixelRatio;
  uniform float uLogoHeight;
  uniform float uScatterRadius;
  uniform float uMaxDispRatio;
  uniform float uScrollFade;

  void main() {
    vec3 pos = position;

    // Tiny idle organic drift
    float idleX = sin(uTime * 0.9 + aSeed.x * 6.2831) * 0.008;
    float idleY = cos(uTime * 0.75 + aSeed.y * 6.2831) * 0.008;
    pos.x += idleX * (1.0 - uHover * 0.5);
    pos.y += idleY * (1.0 - uHover * 0.5);

    // Pointer radial scatter + curl noise in vertex shader (returns to exact rest when uHover == 0)
    vec2 toParticle = pos.xy - uPointer.xy;
    float dist = length(toParticle);
    float falloff = smoothstep(uScatterRadius, 0.0, dist);

    vec2 radialDir = dist > 0.0001 ? normalize(toParticle) : normalize(aSeed.xy * 2.0 - 1.0);
    // Curl-like perpendicular swirl
    vec2 curlDir = vec2(-radialDir.y, radialDir.x) * (aSeed.z * 2.0 - 1.0);
    vec2 disperseDir = normalize(radialDir + curlDir * 0.65);

    float maxDisp = uLogoHeight * uMaxDispRatio;
    float dispAmt = uHover * falloff * maxDisp * (0.45 + 0.55 * aSeed.x);
    pos.xy += disperseDir * dispAmt;
    pos.z += uHover * falloff * (aSeed.y - 0.5) * maxDisp * 0.4;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = clamp((2.6 * uPixelRatio) * (4.8 / max(-mvPosition.z, 1.0)), 1.5, 6.0);

    vAlpha = (0.72 + 0.28 * aSeed.z) * (1.0 - uHover * falloff * 0.35) * uScrollFade;
  }
`;

export const PARTICLE_FRAGMENT_SHADER = /* glsl */ `
  precision mediump float;

  varying float vAlpha;
  uniform vec3 uAccent;

  void main() {
    vec2 c = gl_PointCoord - vec2(0.5);
    float d = length(c);
    if (d > 0.5) discard;
    float soft = 1.0 - smoothstep(0.25, 0.5, d);
    gl_FragColor = vec4(uAccent, soft * vAlpha);
  }
`;
