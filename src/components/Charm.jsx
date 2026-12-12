import { useEffect, useRef } from 'react';

/**
 * Glossy 3D-style ♀ (Venus symbol) built entirely in SVG.
 * Reacts to `energyRef` (0..1) every frame: wobble, bounce, tilt and a
 * highlight that slides across the surface. Gradients are animated with
 * CSS transitions on stop-color so theme changes blend smoothly.
 */
export default function Charm({ theme, energyRef, celebrating, onTap, disabled }) {
  const bodyRef = useRef(null);
  const shineRef = useRef(null);

  useEffect(() => {
    let raf;
    let t0 = performance.now();
    const loop = (now) => {
      const t = (now - t0) / 1000;
      const e = Math.min(1, energyRef.current || 0);
      const wobble = Math.sin(t * (6 + e * 18)) * (2 + e * 14);
      const bounce = Math.abs(Math.sin(t * (4 + e * 10))) * e * -18;
      const squash = 1 + Math.sin(t * (8 + e * 16)) * e * 0.05;
      if (bodyRef.current) {
        bodyRef.current.style.transform =
          `translateY(${bounce}px) rotate(${wobble}deg) scale(${2 - squash}, ${squash})`;
      }
      if (shineRef.current) {
        const dx = Math.sin(t * 2 + e * 3) * (6 + e * 22);
        shineRef.current.setAttribute('transform', `translate(${dx} ${-Math.abs(dx) * 0.3})`);
        shineRef.current.style.opacity = String(0.55 + e * 0.4);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [energyRef]);

  return (
    <button
      type="button"
      className={`charm ${celebrating ? 'charm--burst' : ''}`}
      onClick={onTap}
      disabled={disabled}
      aria-label="Tap to start"
    >
      <div className="charm__float">
        <div ref={bodyRef} className="charm__body">
          <svg viewBox="0 0 240 360" width="100%" height="100%" aria-hidden="true">
            <defs>
              <radialGradient id="cg-fill" cx="35%" cy="28%" r="85%">
                <stop offset="0%" style={{ stopColor: theme.light }} />
                <stop offset="45%" style={{ stopColor: theme.mid }} />
                <stop offset="100%" style={{ stopColor: theme.dark }} />
              </radialGradient>
              <linearGradient id="cg-rim" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#fff" stopOpacity="0.0" />
                <stop offset="70%" stopColor="#fff" stopOpacity="0.0" />
                <stop offset="100%" stopColor="#fff" stopOpacity="0.35" />
              </linearGradient>
              <linearGradient id="cg-bow" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" style={{ stopColor: theme.bow }} />
                <stop offset="100%" style={{ stopColor: theme.bowDark }} />
              </linearGradient>
              <filter id="cg-soft" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" />
              </filter>
            </defs>

            {/* Body: ring + stem + crossbar as one shape */}
            <g>
              <path
                fill="url(#cg-fill)"
                fillRule="evenodd"
                d="M120 22a96 96 0 1 1 0 192a96 96 0 1 1 0-192z
                   M120 72a46 46 0 1 0 0 92a46 46 0 1 0 0-92z"
              />
              <rect x="96" y="200" width="48" height="140" rx="24" fill="url(#cg-fill)" />
              <rect x="56" y="262" width="128" height="46" rx="23" fill="url(#cg-fill)" />
              {/* inner-hole shading for depth */}
              <circle cx="120" cy="118" r="46" fill="none" stroke={theme.dark} strokeOpacity="0.35" strokeWidth="6" filter="url(#cg-soft)" />
              {/* rim light */}
              <path fill="url(#cg-rim)" fillRule="evenodd"
                d="M120 22a96 96 0 1 1 0 192a96 96 0 1 1 0-192zM120 72a46 46 0 1 0 0 92a46 46 0 1 0 0-92z" />
            </g>

            {/* Moving highlights */}
            <g ref={shineRef} style={{ transition: 'opacity .2s' }}>
              <path d="M58 92 Q70 50 116 38" stroke="#fff" strokeWidth="14" strokeLinecap="round" fill="none" opacity="0.75" filter="url(#cg-soft)" />
              <ellipse cx="66" cy="120" rx="6" ry="14" fill="#fff" opacity="0.6" />
              <rect x="104" y="214" width="9" height="40" rx="4.5" fill="#fff" opacity="0.45" />
              <rect x="70" y="270" width="40" height="8" rx="4" fill="#fff" opacity="0.5" />
            </g>

            {/* Cute face on the crossbar */}
            <g className="charm__face">
              <circle cx="104" cy="284" r="5" fill="#2b0a3d" />
              <circle cx="136" cy="284" r="5" fill="#2b0a3d" />
              <circle cx="105.5" cy="282.5" r="1.6" fill="#fff" />
              <circle cx="137.5" cy="282.5" r="1.6" fill="#fff" />
              <path d="M112 293 Q120 300 128 293" stroke="#2b0a3d" strokeWidth="3" strokeLinecap="round" fill="none" />
              <ellipse cx="92" cy="294" rx="7" ry="4" fill="#ff8fb8" opacity="0.6" />
              <ellipse cx="148" cy="294" rx="7" ry="4" fill="#ff8fb8" opacity="0.6" />
            </g>

            {/* Bow on top (the "stem") */}
            <g transform="translate(150 34) rotate(18)">
              <path d="M0 0 C-30 -26 -44 6 -20 14 Z" fill="url(#cg-bow)" />
              <path d="M0 0 C30 -26 44 6 20 14 Z" fill="url(#cg-bow)" />
              <circle r="9" fill={theme.bowDark} />
              <circle cx="-3" cy="-3" r="3" fill="#fff" opacity="0.7" />
            </g>
          </svg>
        </div>
      </div>
      <div className="charm__shadow" />
    </button>
  );
}
