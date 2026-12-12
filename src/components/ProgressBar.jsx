export default function ProgressBar({ value, total, active, theme }) {
  const pct = Math.min(100, (value / total) * 100);
  const left = Math.max(0, total - value);
  return (
    <div className="progress">
      <div
        className="progress__track"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={Math.round(value)}
      >
        <div
          className={`progress__fill ${active ? 'progress__fill--live' : ''}`}
          style={{
            width: `${pct}%`,
            background: `linear-gradient(90deg, ${theme.light}, ${theme.mid}, ${theme.dark})`,
          }}
        />
      </div>
      <div className="progress__nums">
        <span>{value.toFixed(1)}s</span>
        <span>{left.toFixed(1)}s left</span>
      </div>
    </div>
  );
}
