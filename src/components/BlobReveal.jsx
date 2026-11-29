import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { gsap } from 'gsap';

const CAMERA_FOV = 35;
const PLANE_SEGMENTS = 128;

const vertexShader = `
varying vec2 vUv;
void main(){
    vec4 modelPosition = modelMatrix * vec4(position, 1.0);
    vec4 viewPosition = viewMatrix * modelPosition;
    vec4 clipPosition = projectionMatrix * viewPosition;
    gl_Position = clipPosition;
    vUv = uv;
}
`;

const fragmentShader = `
varying vec2 vUv;
uniform float uProgress;      // Animation progress [0..1]
uniform vec2 uSize;           // Container size in pixels
uniform vec3 uBgColor;        // Theme background color
#define PI 3.1415926538

float noise(vec2 point) {
    float frequency = 1.2;
    float angle = atan(point.y, point.x) + uProgress * PI;
    float w0 = (cos(angle * frequency) + 1.0) / 2.0;
    float w1 = (sin(2.0 * angle * frequency) + 1.0) / 2.0;
    float w2 = (cos(3.0 * angle * frequency) + 1.0) / 2.0;
    return (w0 + w1 + w2) / 3.0;
}

float circleSDF(vec2 pos, float rad) {
    float a = sin(uProgress * 0.3) * 0.2;
    float amt = 0.4 + a;
    float circle = length(pos);
    circle += noise(pos) * rad * amt;
    return circle;
}

void main() {
    vec4 bg = vec4(uBgColor, 1.0); // Opaque theme color
    vec4 hole = vec4(0.0, 0.0, 0.0, 0.0); // Transparent hole

    // Guard against progress 0 or 1 edge cases to prevent scattered dot artifacts
    if (uProgress <= 0.001) {
        gl_FragColor = bg;
        return;
    }
    if (uProgress >= 0.999) {
        gl_FragColor = hole;
        return;
    }

    vec2 coords = vUv * uSize;
    vec2 center = vec2(0.5) * uSize;

    float t = pow(uProgress, 2.2);
    float maxDim = sqrt(uSize.x * uSize.x + uSize.y * uSize.y);
    float rad = t * maxDim * 1.1;

    float circle = circleSDF(coords - center, rad);

    // Smooth organic blob hole expansion
    float isInside = step(circle, rad);
    gl_FragColor = mix(bg, hole, isInside);
}
`;

function cameraDistance(height, fov) {
    const h = Math.max(height, 1);
    const r = fov * Math.PI / 360;
    return h / 2 / Math.tan(r) || 1;
}

function fitCamera(camera, width, height) {
    const w = Math.max(width, 1);
    const h = Math.max(height, 1);
    camera.aspect = w / h;
    camera.fov = CAMERA_FOV;
    camera.position.set(0, 0, cameraDistance(h, camera.fov));
    camera.updateProjectionMatrix();
}

const NAMED_EASES = {
    linear: [0, 0, 1, 1],
    easeIn: [.42, 0, 1, 1],
    easeOut: [0, 0, .58, 1],
    easeInOut: [.42, 0, .58, 1]
};

function cubicBezierEase(x1, y1, x2, y2) {
    const cx = 3 * x1;
    const bx = 3 * (x2 - x1) - cx;
    const ax = 1 - cx - bx;
    const cy = 3 * y1;
    const by = 3 * (y2 - y1) - cy;
    const ay = 1 - cy - by;
    const sampleX = t => ((ax * t + bx) * t + cx) * t;
    const sampleY = t => ((ay * t + by) * t + cy) * t;
    const dX = t => (3 * ax * t + 2 * bx) * t + cx;
    return p => {
        let t = p;
        for (let i = 0; i < 8; i++) {
            const x = sampleX(t) - p;
            const d = dX(t);
            if (Math.abs(x) < 1e-4 || Math.abs(d) < 1e-6) break;
            t -= x / d;
        }
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        return sampleY(t);
    };
}

function easeToGsap(ease) {
    if (Array.isArray(ease) && ease.length === 4) return cubicBezierEase(ease[0], ease[1], ease[2], ease[3]);
    const b = typeof ease === "string" && NAMED_EASES[ease] || NAMED_EASES.easeOut;
    return cubicBezierEase(b[0], b[1], b[2], b[3]);
}

function parseCssColor(raw) {
    if (!raw) return null;
    const hex = raw.trim();
    if (hex.startsWith('#')) {
        const clean = hex.slice(1);
        const full = clean.length === 3
            ? clean.split('').map((c) => c + c).join('')
            : clean;
        if (full.length === 6) {
            const num = parseInt(full, 16);
            if (!Number.isNaN(num)) {
                return {
                    r: ((num >> 16) & 255) / 255,
                    g: ((num >> 8) & 255) / 255,
                    b: (num & 255) / 255,
                };
            }
        }
    }
    const rgbMatch = hex.match(/rgba?\((\d+)[,\s]+(\d+)[,\s]+(\d+)/i);
    if (rgbMatch) {
        return {
            r: Number(rgbMatch[1]) / 255,
            g: Number(rgbMatch[2]) / 255,
            b: Number(rgbMatch[3]) / 255,
        };
    }
    return null;
}

function getThemeBgColor() {
    if (typeof document === 'undefined') return { r: 10 / 255, g: 10 / 255, b: 12 / 255 };
    const cssBg = getComputedStyle(document.documentElement).getPropertyValue('--bg-color');
    const parsed = parseCssColor(cssBg);
    if (parsed) return parsed;
    const theme = document.documentElement.getAttribute('data-theme') || 'dark';
    if (theme === 'light') {
        return { r: 250 / 255, g: 248 / 255, b: 245 / 255 };
    }
    return { r: 10 / 255, g: 10 / 255, b: 12 / 255 };
}

export default function BlobReveal(props) {
    const {
        transition = { type: "tween", duration: 1.8, ease: "easeOut" },
        style,
        onComplete
    } = props;

    const trDuration = typeof transition?.duration === "number" ? transition.duration : 1.8;
    const easeKey = JSON.stringify(transition?.ease ?? null);
    const ease = useMemo(() => easeToGsap(transition?.ease), [easeKey]);
    
    const containerRef = useRef(null);
    const canvasRef = useRef(null);
    const sceneRef = useRef(null);
    const rendererRef = useRef(null);
    const cameraRef = useRef(null);
    const meshRef = useRef(null);
    const zoomProbeRef = useRef(null);
    const sizeStateRef = useRef({ width: 0, height: 0, zoom: 0 });
    const rafIdRef = useRef(null);
    const isRenderingRef = useRef(false);
    const scrollTweenRef = useRef(null);
    
    const [themeColor, setThemeColor] = useState(getThemeBgColor);

    useEffect(() => {
        const updateColor = () => {
            setThemeColor(getThemeBgColor());
        };
        
        updateColor();
        const observer = new MutationObserver(updateColor);
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
        return () => observer.disconnect();
    }, []);

    const initThree = useCallback(() => {
        if (!canvasRef.current || !containerRef.current) return null;
        const container = containerRef.current;
        const width = container.clientWidth || container.offsetWidth || window.innerWidth || 1;
        const height = container.clientHeight || container.offsetHeight || window.innerHeight || 1;
        
        const scene = new THREE.Scene();
        sceneRef.current = scene;
        
        const camera = new THREE.PerspectiveCamera(CAMERA_FOV, width / height, .1, 2000);
        fitCamera(camera, width, height);
        cameraRef.current = camera;
        
        const renderer = new THREE.WebGLRenderer({ canvas: canvasRef.current, alpha: true, antialias: true });
        renderer.setSize(width, height, false);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        rendererRef.current = renderer;

        const iw = Math.max(1, width);
        const ih = Math.max(1, height);
        const geometry = new THREE.PlaneGeometry(iw, ih, PLANE_SEGMENTS, PLANE_SEGMENTS);
        const material = new THREE.ShaderMaterial({
            vertexShader,
            fragmentShader,
            transparent: true,
            uniforms: {
                uProgress: { value: 0 },
                uSize: { value: new THREE.Vector2(iw, ih) },
                uBgColor: { value: new THREE.Vector3(themeColor.r, themeColor.g, themeColor.b) },
            }
        });
        const mesh = new THREE.Mesh(geometry, material);
        meshRef.current = mesh;
        scene.add(mesh);
        return { scene, camera, renderer, mesh };
    }, []);

    const resize = useCallback((width, height) => {
        if (!cameraRef.current || !rendererRef.current) return;
        fitCamera(cameraRef.current, width, height);
        rendererRef.current.setSize(width, height, false);
        rendererRef.current.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        const mesh = meshRef.current;
        if (mesh) {
            const iw = Math.max(1, width);
            const ih = Math.max(1, height);
            if (mesh.geometry) mesh.geometry.dispose();
            mesh.geometry = new THREE.PlaneGeometry(iw, ih, PLANE_SEGMENTS, PLANE_SEGMENTS);
            if (mesh.material?.uniforms?.uSize) mesh.material.uniforms.uSize.value.set(iw, ih);
        }
    }, []);

    const renderOnce = useCallback(() => {
        if (!rendererRef.current || !sceneRef.current || !cameraRef.current) return;
        rendererRef.current.render(sceneRef.current, cameraRef.current);
    }, []);

    const renderLoop = useCallback(() => {
        renderOnce();
        rafIdRef.current = isRenderingRef.current ? requestAnimationFrame(renderLoop) : null;
    }, [renderOnce]);

    const startLoop = useCallback(() => {
        isRenderingRef.current = true;
        if (rafIdRef.current == null) rafIdRef.current = requestAnimationFrame(renderLoop);
    }, [renderLoop]);

    const stopLoop = useCallback(() => {
        isRenderingRef.current = false;
        if (rafIdRef.current != null) {
            cancelAnimationFrame(rafIdRef.current);
            rafIdRef.current = null;
        }
    }, []);

    useEffect(() => {
        if (meshRef.current?.material?.uniforms?.uBgColor) {
            meshRef.current.material.uniforms.uBgColor.value.set(themeColor.r, themeColor.g, themeColor.b);
            renderOnce();
        }
    }, [themeColor, renderOnce]);

    useEffect(() => {
        initThree();
        if (rendererRef.current && sceneRef.current && cameraRef.current) renderOnce();
        
        return () => {
            stopLoop();
            if (rendererRef.current) { rendererRef.current.dispose(); rendererRef.current = null; }
            if (sceneRef.current) { sceneRef.current.clear(); sceneRef.current = null; }
        };
    }, [initThree, stopLoop, renderOnce]);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;
        const measure = () => {
            const w = container.clientWidth || container.offsetWidth || 1;
            const h = container.clientHeight || container.offsetHeight || 1;
            const s = sizeStateRef.current;
            if (Math.abs(w - s.width) > 1 || Math.abs(h - s.height) > 1) {
                s.width = w;
                s.height = h;
                resize(w, h);
                renderOnce();
            }
        };
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(container);
        const zoomTimer = setInterval(() => {
            const probeW = zoomProbeRef.current?.getBoundingClientRect().width ?? 20;
            const s = sizeStateRef.current;
            if (Math.abs(probeW - s.zoom) > .5) {
                s.zoom = probeW;
                measure();
            }
        }, 250);
        return () => { observer.disconnect(); clearInterval(zoomTimer); };
    }, [resize, renderOnce]);

    const triggerReveal = useCallback(() => {
        if (!meshRef.current?.material) return;
        const material = meshRef.current.material;
        
        if (scrollTweenRef.current) return;
        startLoop();
        scrollTweenRef.current = gsap.to(material.uniforms.uProgress, {
            value: 1,
            duration: trDuration,
            ease,
            onUpdate: renderOnce,
            onComplete: () => {
                renderOnce();
                stopLoop();
                scrollTweenRef.current = null;
                if (onComplete) onComplete();
            }
        });
    }, [trDuration, ease, renderOnce, startLoop, stopLoop, onComplete]);

    useEffect(() => {
        const handleTrigger = () => triggerReveal();
        window.addEventListener('trigger-blob-reveal', handleTrigger);
        return () => window.removeEventListener('trigger-blob-reveal', handleTrigger);
    }, [triggerReveal]);

    return (
        <div
            ref={containerRef}
            style={{ ...style, position: "absolute", top: 0, left: 0, width: "100%", height: "100%", overflow: "hidden", display: "block", margin: 0, padding: 0 }}
        >
            <div ref={zoomProbeRef} style={{ position: "absolute", width: 20, height: 20, opacity: 0, pointerEvents: "none" }} />
            <canvas ref={canvasRef} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }} />
        </div>
    );
}
