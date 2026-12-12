import { useMemo } from 'react';

const COLOURS = ['#ff4fa3', '#9d4edd', '#ffd166', '#06d6a0', '#4cc9f0', '#ff7b54'];

export default function CompletionScreen({ message, onReplay, theme }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: 90 }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.8,
        dur: 2.2 + Math.random() * 1.8,
        size: 6 + Math.random() * 7,
        rot: Math.random() * 360,
        drift: (Math.random() - 0.5) * 120,
        color: COLOURS[i % COLOURS.length],
        round: Math.random() > 0.6,
      })),
    []
  );

  return (
    <div className="done">
      <div className="confetti" aria-hidden="true">
        {pieces.map((p, i) => (
          <span
            key={i}
            style={{
              left: `${p.left}%`,
              width: p.size,
              height: p.round ? p.size : p.size * 0.45,
              background: p.color,
              borderRadius: p.round ? '50%' : 2,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.dur}s`,
              '--rot': `${p.rot}deg`,
              '--drift': `${p.drift}px`,
            }}
          />
        ))}
      </div>
      <div className="done__card">
        <div className="done__emoji">🎉</div>
        <h2>Challenge complete!</h2>
        <p>{message}</p>
        <button
          type="button"
          className="btn"
          style={{ background: `linear-gradient(135deg, ${theme.light}, ${theme.mid} 60%, ${theme.dark})` }}
          onClick={onReplay}
        >
          Play again
        </button>
      </div>
    </div>
  );
}
