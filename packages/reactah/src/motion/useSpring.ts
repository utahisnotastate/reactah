import { useEffect, useRef, useState } from "react";

export type SpringPreset = "snappy" | "smooth" | "bouncy" | "gentle";

export const SPRING_PARAMS: Record<SpringPreset, { omega0: number; zeta: number }> = {
  snappy: { omega0: 22.0, zeta: 0.82 },
  smooth: { omega0: 16.0, zeta: 1.0 },
  bouncy: { omega0: 19.0, zeta: 0.58 },
  gentle: { omega0: 11.0, zeta: 1.15 },
};

/**
 * Exact closed-form analytical damped harmonic oscillator step.
 * Unconditionally stable at 60Hz, 120Hz, and 240Hz (zero Euler drift).
 * Complexity: Time O(1), Space O(1).
 */
export function advanceSpringExact(
  u: number,
  v: number,
  dt: number,
  omega0: number,
  zeta: number
): [number, number] {
  const decay = Math.exp(-zeta * omega0 * dt);
  if (Math.abs(zeta - 1.0) < 1e-4) {
    const b = v + omega0 * u;
    const uNext = decay * (u + b * dt);
    const vNext = decay * (b - omega0 * (u + b * dt));
    return [uNext, vNext];
  }
  if (zeta < 1.0) {
    const wd = omega0 * Math.sqrt(1.0 - zeta * zeta);
    const b = (v + zeta * omega0 * u) / wd;
    const c = Math.cos(wd * dt);
    const s = Math.sin(wd * dt);
    const uNext = decay * (u * c + b * s);
    const vNext = decay * ((-zeta * omega0 * u + wd * b) * c + (-zeta * omega0 * b - wd * u) * s);
    return [uNext, vNext];
  }
  const a = omega0 * Math.sqrt(zeta * zeta - 1.0);
  const b = (v + zeta * omega0 * u) / a;
  const ch = Math.cosh(a * dt);
  const sh = Math.sinh(a * dt);
  const uNext = decay * (u * ch + b * sh);
  const vNext = decay * ((-zeta * omega0 * u + a * b) * ch + (-zeta * omega0 * b + a * u) * sh);
  return [uNext, vNext];
}

/**
 * Beginner-friendly 1-line spring animation hook honoring prefers-reduced-motion.
 * Complexity: Time O(1) per animation frame, Space O(1).
 */
export function useSpring(target: number, preset: SpringPreset = "snappy"): number {
  const [value, setValue] = useState(target);
  const posRef = useRef(target);
  const velRef = useRef(0);

  useEffect(() => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      posRef.current = target;
      velRef.current = 0;
      setValue(target);
      return;
    }

    const { omega0, zeta } = SPRING_PARAMS[preset];
    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number): void => {
      const dt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;
      const [uNext, vNext] = advanceSpringExact(posRef.current - target, velRef.current, dt, omega0, zeta);
      posRef.current = target + uNext;
      velRef.current = vNext;

      if (Math.abs(uNext) < 1e-3 && Math.abs(vNext) < 1e-3) {
        posRef.current = target;
        velRef.current = 0;
        setValue(target);
        return;
      }
      setValue(posRef.current);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [target, preset]);

  return value;
}
