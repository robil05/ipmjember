"use client";

import { useEffect, useRef, useState } from "react";

interface AnimatedStatValueProps {
  value: string | number;
  suffix?: string;
}

interface ParsedStat {
  target: number;
  useGrouping: boolean;
  trailing: string;
}

function parseStatString(raw: string): ParsedStat | null {
  const match = raw.match(/^(\d{1,3}(?:\.\d{3})+|\d+)(.*)$/);
  if (!match) return null;

  const [, rawNum, trailing] = match;
  if (rawNum.length > 1 && rawNum.startsWith("0")) return null;
  if (/\d/.test(trailing)) return null;

  const digits = rawNum.replace(/\./g, "");
  const target = Number(digits);
  if (!Number.isSafeInteger(target) || target <= 0) return null;

  return {
    target,
    useGrouping: rawNum.includes("."),
    trailing,
  };
}

/** Count-up statistic supporting numeric or formatted strings like "500+" without 0/blank SSR flash. */
export function AnimatedStatValue({
  value,
  suffix = "",
}: AnimatedStatValueProps) {
  const rawText =
    typeof value === "number" ? value.toLocaleString("id-ID") : value.trim();
  const parsed = parseStatString(rawText);

  const [animated, setAnimated] = useState<{
    key: string;
    count: number;
  } | null>(null);
  const elRef = useRef<HTMLSpanElement | null>(null);
  const animatedKeyRef = useRef<string | null>(null);

  const targetValue = parsed?.target ?? 0;

  useEffect(() => {
    const el = elRef.current;
    if (!el || targetValue <= 0) return;
    if (animatedKeyRef.current === rawText) return;

    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let rafId = 0;
    const duration = 700;

    const startAnimation = () => {
      if (animatedKeyRef.current === rawText) return;
      animatedKeyRef.current = rawText;
      const startTime = performance.now();

      const step = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const nextVal = Math.round(eased * targetValue);
        setAnimated({ key: rawText, count: nextVal });
        if (progress < 1) {
          rafId = window.requestAnimationFrame(step);
        }
      };

      rafId = window.requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          startAnimation();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [rawText, targetValue]);

  let displayText = rawText;
  if (parsed && animated?.key === rawText) {
    const formattedNumber = parsed.useGrouping
      ? animated.count.toLocaleString("id-ID")
      : String(animated.count);
    displayText = `${formattedNumber}${parsed.trailing}`;
  }

  return (
    <span ref={elRef} className="tabular-nums">
      {displayText}
      {suffix}
    </span>
  );
}
