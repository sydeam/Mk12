import React, { useRef, useState } from 'react';

export default function MagneticCard({ children, className = '', style = {}, featured = false }) {
  const cardRef = useRef(null);
  const [glowPos, setGlowPos] = useState({ x: 50, y: 50, opacity: 0 });

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = ((y - centerY) / centerY) * -6;
    const rotateY = ((x - centerX) / centerX) * 6;

    cardRef.current.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
    cardRef.current.style.transition = 'transform 0.12s cubic-bezier(0.16, 1, 0.3, 1)';

    setGlowPos({
      x,
      y,
      opacity: 1,
    });
  };

  const handleMouseLeave = () => {
    if (!cardRef.current) return;
    cardRef.current.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    cardRef.current.style.transition = 'transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)';
    setGlowPos((prev) => ({ ...prev, opacity: 0 }));
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative overflow-hidden group cursor-pointer ${className}`}
      style={{
        transformStyle: 'preserve-3d',
        willChange: 'transform',
        ...style,
      }}
    >
      <div
        className="pointer-events-none absolute rounded-full transition-opacity duration-300 -z-0"
        style={{
          width: '300px',
          height: '300px',
          left: `${glowPos.x}px`,
          top: `${glowPos.y}px`,
          transform: 'translate(-50%, -50%)',
          opacity: glowPos.opacity,
          background: featured
            ? 'radial-gradient(circle, rgb(var(--c-accent) / 0.24) 0%, transparent 72%)'
            : 'radial-gradient(circle, rgb(var(--c-accent) / 0.14) 0%, transparent 72%)',
        }}
      />

      <div className="relative z-10 h-full flex flex-col justify-between">
        {children}
      </div>
    </div>
  );
}
