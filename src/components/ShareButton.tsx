"use client";

import { Check, Share2 } from "lucide-react";
import { useState } from "react";

export function ShareButton({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      const url = window.location.href;
      if (navigator.share) {
        await navigator.share({ title, url }).catch(() => {});
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-3.5 py-2 text-xs font-semibold text-ink transition hover:border-primary hover:bg-accent-soft"
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-accent" />
          Tautan Disalin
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
