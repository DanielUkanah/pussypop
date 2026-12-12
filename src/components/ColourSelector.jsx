import { useRef } from 'react';

export default function ColourSelector({ themes, index, onChange }) {
  const start = useRef(null);

  const onPointerDown = (e) => {
    start.current = e.clientX;
  };
  const onPointerUp = (e) => {
    if (start.current == null) return;
    const dx = e.clientX - start.current;
    start.current = null;
    if (Math.abs(dx) < 36) return;
    const next = (index + (dx < 0 ? 1 : -1) + themes.length) % themes.length;
    onChange(next);
  };

  return (
    <div
      className="colours"
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => (start.current = null)}
    >
      <div className="colours__dots" role="radiogroup" aria-label="Colour">
        {themes.map((t, i) => (
          <button
            key={t.id}
            type="button"
            role="radio"
            aria-checked={i === index}
            aria-label={t.name}
            className={`dot ${i === index ? 'dot--on' : ''}`}
            style={{ background: `radial-gradient(circle at 35% 30%, ${t.light}, ${t.mid} 55%, ${t.dark})` }}
            onClick={() => onChange(i)}
          />
        ))}
      </div>
      <p className="colours__hint">Swipe to change colour · <span>{themes[index].name}</span></p>
    </div>
  );
}
