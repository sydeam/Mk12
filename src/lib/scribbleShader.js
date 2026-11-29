/**
 * scribbleShader.js — Custom GLSL shaders & tuning constants for the
 * hand-drawn #d8503f crayon scribble backdrop in ThreeBackdrop.
 */

export const SCRIBBLE_CONSTANTS = {
  markColorHex: '#d8503f',
  markBrightHex: '#f06a58',
  texturePath: '/mark-twelve-scribble.png',
  layerCount: 5,
  drawDurationSec: 2.2,
  drawStaggerSec: 0.15,
  jitterAmplitudePx: 1.5,
  jitterFps: 10.0,
  pointerRadius: 0.28,
  pointerBrightenStrength: 0.42,
  pointerTiltX: 0.12,
  pointerTiltY: 0.16,
  pointerDepthPush: 0.22,
  scrollStart: 'top top',
  scrollEnd: 'bottom top',
  scrollScrub: 0.45,
  scrollTargetOpacity: 0.08,
  scrollStretchX: 1.48,
  scrollDriftLeft: -0.32,
  grainOpacity: 0.04,
  maxPixelRatio: 2,
  maxFps: 60,
  idleTimeoutMs: 18000,
};

export const SCRIBBLE_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec2 vScreenUv;

  uniform float uScrollHandoff;
  uniform float uScrollStretchX;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Subtle organic horizontal stretch during ScrollTrigger handoff
    float stretch = mix(1.0, uScrollStretchX, uScrollHandoff);
    pos.x *= stretch;

    vec4 clipPos = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    gl_Position = clipPos;

    // Normalized device coords -> [0, 1] screen UV for pointer radial brighten
    vScreenUv = (clipPos.xy / max(clipPos.w, 0.0001)) * 0.5 + 0.5;
  }
`;

export const SCRIBBLE_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;
  varying vec2 vScreenUv;

  uniform sampler2D uTexture;
  uniform vec3 uColor;
  uniform vec3 uBrightColor;
  uniform float uProgress;
  uniform float uTime;
  uniform float uJitterMix;
  uniform float uJitterPx;
  uniform float uJitterFps;
  uniform vec2 uResolution;
  uniform vec2 uPointer;
  uniform float uPointerActive;
  uniform float uPointerRadius;
  uniform float uPointerBrighten;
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
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float amp = 0.5;
    for (int i = 0; i < 3; i++) {
      v += amp * valueNoise(p);
      p = p * 2.04 + vec2(13.1, 7.7);
      amp *= 0.5;
    }
    return v;
  }

  void main() {
    // Stepped 8-12fps hand-jitter wobble (1-2px) after draw-on
    float steppedTime = floor(uTime * uJitterFps) / uJitterFps;
    vec2 pxToUv = vec2(uJitterPx) / max(uResolution, vec2(1.0));

    float jx = (valueNoise(vUv * 5.5 + vec2(steppedTime * 1.3, uLayerSeed * 3.1)) - 0.5) * 2.0;
    float jy = (valueNoise(vUv * 5.5 + vec2(uLayerSeed * 4.7, steppedTime * 1.7)) - 0.5) * 2.0;
    vec2 jitteredUv = clamp(vUv + vec2(jx, jy) * pxToUv * uJitterMix, 0.0, 1.0);

    vec4 tex = texture2D(uTexture, jitteredUv);
    if (tex.a < 0.015) discard;

    // Toothy wax-crayon edge noise for left-to-right draw-on
    float bandNoise = fbm(vec2(vUv.y * 14.0 + uLayerSeed * 2.3, vUv.x * 4.0 + uLayerSeed));
    float toothNoise = valueNoise(vUv * vec2(145.0, 110.0) + uLayerSeed * 11.0);
    float crayonFront = mix(-0.18, 1.18, clamp(uProgress, 0.0, 1.0));
    float raggedCoord = vUv.x + (bandNoise - 0.5) * 0.16 + (toothNoise - 0.5) * 0.08;

    float drawMask = 1.0 - smoothstep(crayonFront - 0.055, crayonFront + 0.015, raggedCoord);
    // Paper-tooth dry-brush grain along the crayon strokes
    float waxTexture = mix(0.76, 1.0, smoothstep(0.22, 0.82, toothNoise + 0.25));
    // Extra dry-crayon breakup near the active leading edge
    float edgeZone = smoothstep(crayonFront - 0.12, crayonFront, raggedCoord);
    float edgeBreakup = mix(1.0, smoothstep(0.32, 0.78, toothNoise), edgeZone * (1.0 - step(0.995, uProgress)));

    // Pointer red-only radial brighten strictly on the strokes (no bloom/glow)
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 delta = (vScreenUv - uPointer) * vec2(aspect, 1.0);
    float radial = smoothstep(uPointerRadius, 0.0, length(delta)) * uPointerActive;

    vec3 strokeColor = mix(uColor, uBrightColor, radial * uPointerBrighten);
    float targetAlpha = mix(uBaseOpacity, uScrollOpacity, uScrollHandoff);
    float alpha = tex.a * drawMask * waxTexture * edgeBreakup * targetAlpha * (1.0 + radial * 0.28);

    if (alpha < 0.004) discard;
    gl_FragColor = vec4(strokeColor, clamp(alpha, 0.0, 1.0));
  }
`;

export const GRAIN_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

export const GRAIN_FRAGMENT_SHADER = /* glsl */ `
  precision mediump float;
  varying vec2 vUv;

  uniform float uTime;
  uniform float uGrainOpacity;
  uniform vec2 uResolution;
  uniform float uLightTheme;

  float hash(vec2 p) {
    p = fract(p * vec2(234.34, 435.345));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }

  void main() {
    float stepped = floor(uTime * 10.0) * 0.1;
    vec2 pixelCoord = floor(vUv * uResolution * 0.85);
    float n = hash(pixelCoord + vec2(stepped * 17.3, stepped * 29.7));
    // Subtle 3-5% paper/film grain
    vec3 grainTone = uLightTheme > 0.5 ? vec3(0.08, 0.06, 0.05) : vec3(0.96, 0.93, 0.91);
    float alpha = n * uGrainOpacity;
    gl_FragColor = vec4(grainTone, alpha);
  }
`;
