"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";

interface TelemetryNumberProps {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  className?: string;
  scramble?: boolean; // Enable character scramble reveal
}

const SCRAMBLE_CHARS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ!@#$%^&*";

export function TelemetryNumber({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  duration = 0.6,
  className = "",
  scramble = false,
}: TelemetryNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.2 });
  const [displayValue, setDisplayValue] = useState<string>(value.toFixed(decimals));
  const [hasAnimated, setHasAnimated] = useState(false);

  // Format the final value
  const formattedValue = value.toFixed(decimals);

  useEffect(() => {
    if (!isInView || hasAnimated) return;

    // Respect prefers-reduced-motion
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplayValue(formattedValue);
      setHasAnimated(true);
      return;
    }

    setHasAnimated(true);

    if (scramble) {
      // Character scramble reveal (cryptographic style)
      scrambleReveal(formattedValue);
    } else {
      // Count-up animation
      countUpReveal(value, decimals, duration);
    }
  }, [isInView, hasAnimated]);

  const countUpReveal = (targetValue: number, dec: number, dur: number) => {
    let startTime: number | null = null;
    let animationFrameId: number;
    const durationMs = dur * 1000;

    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / durationMs, 1);

      // Snappy ease out: 1 - 2^(-10 * t)
      const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const current = ease * targetValue;

      setDisplayValue(current.toFixed(dec));

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(step);
      } else {
        setDisplayValue(formattedValue);
      }
    };

    animationFrameId = requestAnimationFrame(step);

    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  };

  const scrambleReveal = (target: string) => {
    const chars = target.split("");
    const length = chars.length;
    let frame = 0;
    const totalFrames = 20; // ~300ms at 60fps
    let animationFrameId: number;

    const step = () => {
      frame++;
      const progress = Math.min(frame / totalFrames, 1);

      // Easing: slow start, fast middle, slow end
      const eased = progress < 0.5
        ? 2 * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 2) / 2;

      const resolvedCount = Math.floor(eased * length);
      let display = "";

      for (let i = 0; i < length; i++) {
        if (i < resolvedCount) {
          display += chars[i];
        } else if (chars[i] === ".") {
          display += ".";
        } else {
          // Scramble with random chars
          display += SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
        }
      }

      setDisplayValue(display);

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(step);
      } else {
        setDisplayValue(target);
      }
    };

    animationFrameId = requestAnimationFrame(step);

    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  };

  return (
    <span ref={ref} className={`tabular-nums inline-block ${className}`}>
      {prefix}
      {displayValue}
      {suffix}
    </span>
  );
}

export default TelemetryNumber;

