import { useEffect, useRef } from 'react';
import { BufferGeometry, Group, LineBasicMaterial, LineLoop, PerspectiveCamera, Scene, Vector3, WebGLRenderer } from 'three';
import { gsap } from '../lib/gsap';

export default function ServiceHeroMotion() {
  const mount = useRef(null);

  useEffect(() => {
    const host = mount.current;
    const media = gsap.matchMedia();

    media.add('(min-width: 48rem) and (prefers-reduced-motion: no-preference)', () => {
      let renderer;
      try {
        renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
      } catch {
        return undefined;
      }

      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      host.appendChild(renderer.domElement);
      const scene = new Scene();
      const camera = new PerspectiveCamera(36, 1, 0.1, 30);
      camera.position.z = 8;

      const rings = new Group();
      rings.position.x = 0.45;
      scene.add(rings);
      const points = Array.from({ length: 112 }, (_, index) => {
        const angle = index * 2 * Math.PI / 112;
        return new Vector3(Math.cos(angle) * 2.15, Math.sin(angle) * 1.55, 0);
      });
      const geometry = new BufferGeometry().setFromPoints(points);
      const materials = [];
      for (let index = 0; index < 14; index++) {
        const material = new LineBasicMaterial({
          color: 0xd8503f, transparent: true, opacity: .28 - index * .012, depthWrite: false,
        });
        materials.push(material);
        const ring = new LineLoop(geometry, material);
        ring.scale.setScalar(1 - index * .033);
        ring.position.z = index * .058;
        ring.rotation.z = index * .026;
        rings.add(ring);
      }

      const render = () => renderer.render(scene, camera);
      const resize = new ResizeObserver(() => {
        const { clientWidth, clientHeight } = host;
        if (!clientWidth || !clientHeight) return;
        camera.aspect = clientWidth / clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(clientWidth, clientHeight, false);
        render();
      });
      resize.observe(host);

      gsap.fromTo(rings.rotation, { x: 1.02, y: -0.75, z: -0.42 }, {
        x: .68, y: -.32, z: -.58, duration: 1.65, ease: 'power3.out', onUpdate: render,
      });
      gsap.to(rings.position, {
        x: 1.05,
        y: -.42,
        ease: 'none',
        scrollTrigger: { trigger: host.parentElement, start: 'top top', end: 'bottom top', scrub: true },
        onUpdate: render,
      });

      return () => {
        resize.disconnect();
        renderer.domElement.remove();
        geometry.dispose();
        materials.forEach(material => material.dispose());
        renderer.dispose();
      };
    });

    return () => media.revert();
  }, []);

  return <div className="services-hero-motion" aria-hidden="true" ref={mount} />;
}
