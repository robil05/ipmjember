"use client";

import { useEffect, useRef } from "react";

export function ReadingProgress() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const bar = ref.current;
    const article = bar?.closest("article");
    if (!article || !bar) return;
    function update() {
      const rect = article!.getBoundingClientRect();
      const range = rect.height - window.innerHeight + 80;
      const fraction = range > 0 ? (80 - rect.top) / range : Number(rect.bottom <= window.innerHeight);
      bar!.style.transform = "scaleX(" + Math.min(1, Math.max(0, fraction)) + ")";
    }
    const observer = new ResizeObserver(update);
    observer.observe(article);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return <div aria-hidden="true" ref={ref} className="fixed inset-x-0 top-0 z-50 h-1 origin-left scale-x-0 bg-emerald-600" />;
}
