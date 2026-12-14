"use client";

import { Check, Share2 } from "lucide-react";
import { useState } from "react";

export function ShareButton({ title }: { title: string }) {
  const [feedback, setFeedback] = useState<"shared" | "copied" | null>(null);

  async function handleShare() {
    const url = window.location.href;

    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, url });
        setFeedback("shared");
        setTimeout(() => setFeedback(null), 2200);
        return;
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }
      }
    }

    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(url);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = url;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      setFeedback("copied");
      setTimeout(() => setFeedback(null), 2200);
    } catch {
      setFeedback(null);
    }
  }

  return (
    <button
      type="button"
      onClick={handleShare}
      className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-3.5 py-2 text-xs font-semibold text-ink transition hover:border-primary hover:bg-accent-soft"
    >
      {feedback ? (
        <>
          <Check className="h-3.5 w-3.5 text-accent" />
          {feedback === "shared" ? "Dibagikan" : "Tautan Disalin"}
        </>
      ) : (
        <>
          <Share2 className="h-3.5 w-3.5" />
          Bagikan
        </>
      )}
    </button>
  );
}
