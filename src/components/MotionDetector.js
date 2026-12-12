import { useEffect, useRef } from 'react';
import { MOTION } from '../config.js';

export const motionSupported = () =>
  typeof window !== 'undefined' && 'DeviceMotionEvent' in window;

/**
 * Must be called straight from a tap handler: iOS Safari only shows the
 * permission prompt in response to a user gesture.
 * Resolves to 'granted' | 'denied' | 'unsupported'.
 */
export async function requestMotionPermission() {
  if (!motionSupported()) return 'unsupported';
  const DME = window.DeviceMotionEvent;
  if (typeof DME.requestPermission === 'function') {
    try {
      return (await DME.requestPermission()) === 'granted' ? 'granted' : 'denied';
    } catch {
      return 'denied';
    }
  }
  return 'granted'; // Android Chrome and others need no prompt
}

/**
 * Listens to devicemotion only while `active` is true, and keeps
 * intensityRef.current updated with a smoothed linear-acceleration
 * magnitude in m/s². Calls onNoSensor if no events arrive in time
 * (desktop browsers, or sensors disabled).
 */
export function useMotionDetector({ active, intensityRef, onNoSensor }) {
  const gravity = useRef({ x: 0, y: 0, z: 0, ready: false });
  const noSensorCb = useRef(onNoSensor);
  noSensorCb.current = onNoSensor;

  useEffect(() => {
    if (!active) return undefined;
    let gotEvent = false;
    const g = gravity.current;

    const onMotion = (e) => {
      let x, y, z;
      const a = e.acceleration;
      if (a && a.x != null) {
        ({ x, y, z } = a);
      } else {
        const ag = e.accelerationIncludingGravity;
        if (!ag || ag.x == null) return;
        const k = MOTION.gravityFilter;
        if (!g.ready) {
          Object.assign(g, { x: ag.x, y: ag.y, z: ag.z, ready: true });
        }
        g.x = k * g.x + (1 - k) * ag.x;
        g.y = k * g.y + (1 - k) * ag.y;
        g.z = k * g.z + (1 - k) * ag.z;
        x = ag.x - g.x;
        y = ag.y - g.y;
        z = ag.z - g.z;
      }
      gotEvent = true;
      const mag = Math.sqrt(x * x + y * y + z * z);
      const s = MOTION.smoothing;
      intensityRef.current = intensityRef.current * (1 - s) + mag * s;
    };

    window.addEventListener('devicemotion', onMotion);
    const timer = setTimeout(() => {
      if (!gotEvent) noSensorCb.current?.();
    }, MOTION.sensorTimeoutMs);

    return () => {
      window.removeEventListener('devicemotion', onMotion);
      clearTimeout(timer);
      g.ready = false;
    };
  }, [active, intensityRef]);
}
