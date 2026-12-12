import { useCallback, useEffect, useRef, useState } from 'react';
import Charm from './Charm.jsx';
import ColourSelector from './ColourSelector.jsx';
import ProgressBar from './ProgressBar.jsx';
import CompletionScreen from './CompletionScreen.jsx';
import { requestMotionPermission, useMotionDetector } from './MotionDetector.js';
import { unlockAudio, playBurst } from './sound.js';
import { CHALLENGE_SECONDS, COMPLETION_LINES, MOTION, THEMES } from '../config.js';

// phase: idle → asking → playing → done
export default function GameController() {
  const [themeIndex, setThemeIndex] = useState(0);
  const [phase, setPhase] = useState('idle');
  const [fallback, setFallback] = useState(false); // tap-to-shake when no sensor
  const [moving, setMoving] = useState(false);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState('');

  const intensityRef = useRef(0); // smoothed m/s²
  const energyRef = useRef(0); // 0..1, drives the animation
  const progressRef = useRef(0);
  const movingRef = useRef(false);

  const theme = THEMES[themeIndex];
  const playing = phase === 'playing';

  useMotionDetector({
    active: playing && !fallback,
    intensityRef,
    onNoSensor: () => setFallback(true),
  });

  const start = useCallback(async () => {
    if (phase !== 'idle') {
      if (playing && fallback) intensityRef.current += 4.5; // tap = shake
      return;
    }
    unlockAudio();
    setPhase('asking');
    const result = await requestMotionPermission();
    progressRef.current = 0;
    intensityRef.current = 0;
    setProgress(0);
    setFallback(result !== 'granted');
    setPhase('playing');
  }, [phase, playing, fallback]);

  // Main loop: accumulate time only while moving.
  useEffect(() => {
    if (!playing) {
      energyRef.current = 0;
      return undefined;
    }
    let raf;
    let last = performance.now();
    let lastPaint = 0;
    const loop = (now) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (fallback) intensityRef.current *= Math.pow(0.04, dt); // taps fade quickly

      const i = intensityRef.current;
      const isMoving = movingRef.current ? i > MOTION.keepThreshold : i > MOTION.startThreshold;
      if (isMoving !== movingRef.current) {
        movingRef.current = isMoving;
        setMoving(isMoving);
      }
      energyRef.current = Math.min(1, i / 12) * (0.4 + 0.6 * (progressRef.current / CHALLENGE_SECONDS));
      if (isMoving) progressRef.current = Math.min(CHALLENGE_SECONDS, progressRef.current + dt);

      if (now - lastPaint > 50) {
        lastPaint = now;
        setProgress(progressRef.current);
      }
      if (progressRef.current >= CHALLENGE_SECONDS) {
        setProgress(CHALLENGE_SECONDS);
        setMessage(COMPLETION_LINES[Math.floor(Math.random() * COMPLETION_LINES.length)]);
        movingRef.current = false;
        setMoving(false);
        playBurst();
        if (navigator.vibrate) navigator.vibrate([30, 30, 30, 30, 40, 30, 250]);
        setPhase('done');
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing, fallback]);

  // Block page scroll / pull-to-refresh while playing.
  useEffect(() => {
    if (!playing) return undefined;
    const stop = (e) => e.preventDefault();
    document.addEventListener('touchmove', stop, { passive: false });
    return () => document.removeEventListener('touchmove', stop);
  }, [playing]);

  const replay = () => {
    progressRef.current = 0;
    intensityRef.current = 0;
    setProgress(0);
    setPhase('idle');
  };

  let status = 'Tap the charm to start';
  if (phase === 'asking') status = 'Allow motion access to play…';
  if (playing && progress === 0 && !moving)
    status = fallback ? 'No motion sensor. Tap the charm fast instead!' : 'Go! Shake your phone';
  else if (playing && moving) status = 'Keep going! 🔥';
  else if (playing) status = fallback ? 'Paused. Keep tapping!' : 'Paused. Keep shaking!';
  if (phase === 'done') status = 'Done! 🎉';

  return (
    <main className="app" style={{ '--accent': theme.mid }}>
      <ColourSelector themes={THEMES} index={themeIndex} onChange={setThemeIndex} />

      <section className="stage">
        <Charm
          theme={theme}
          energyRef={energyRef}
          celebrating={phase === 'done'}
          onTap={start}
          disabled={phase === 'asking' || phase === 'done'}
        />
      </section>

      <footer className="panel">
        <p className="panel__instruction">
          {fallback && playing ? 'Tap the charm rapidly to fill the bar' : 'Tap the charm once, then move your phone'}
        </p>
        <ProgressBar value={progress} total={CHALLENGE_SECONDS} active={moving} theme={theme} />
        <p className={`panel__status ${moving ? 'panel__status--live' : ''}`} aria-live="polite">
          {status}
        </p>
      </footer>

      {phase === 'done' && <CompletionScreen message={message} onReplay={replay} theme={theme} />}
    </main>
  );
}
