/**
 * scribbleShader.js — Shaders & constants for the toned-down layered planes in ThreeBackdrop.
 * All accent colors are read from --c-accent at runtime.
 */

export const SCRIBBLE_CONSTANTS = {
  texturePath: `${import.meta.env.BASE_URL}mark-twelve-scribble.png`,
  drawDurationSec: 2.2,
  drawStaggerSec: 0.15,
  jitterAmplitudePx: 1.2,
  jitterFps: 10.0,
  scrollStart: 'top top',
  scrollEnd: 'bottom top',
  scrollTargetOpacity: 0.0,
  scrollStretchX: 1.48,
  scrollDriftLeft: -0.65,
  maxPixelRatioDesktop: 2,
  maxPixelRatioMobile: 1.5,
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
