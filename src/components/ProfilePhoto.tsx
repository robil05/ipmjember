"use client";

import { Expand, X } from "lucide-react";
import type { ImageProps } from "next/image";
import { useRef, useState } from "react";
import { PortalImage } from "@/components/PortalImage";
import { getInitials } from "@/lib/utils";

export function ProfilePhoto({ centered, ...props }: ImageProps & { centered?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState<ImageProps["src"] | null>(null);
  const [previewError, setPreviewError] = useState(false);
  const { src, alt, width } = props;

  if (failed === src) {
    return (
      <span className={`${props.className} flex items-center justify-center bg-dark font-bold text-primary`}>
        {getInitials(alt)}
      </span>
    );
  }

  return (
    <>
      <button
        type="button"
        aria-label={`Lihat foto profil ${alt}`}
        aria-haspopup="dialog"
        className={`relative z-10 block w-fit shrink-0 cursor-zoom-in rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent ${centered ? "mx-auto" : ""}`}
        onClick={() => {
          setPreviewError(false);
          setOpen(true);
          dialog.current?.showModal();
        }}
      >
        <PortalImage {...props} onError={() => setFailed(src)} />
        {Number(width) >= 56 && (
          <span className="absolute right-0 bottom-0 rounded-full bg-primary p-1 text-ink shadow-sm ring-2 ring-white">
            <Expand aria-hidden className="size-3.5" />
          </span>
        )}
      </button>
      <dialog
        ref={dialog}
        aria-label={`Foto profil ${alt}`}
        className="m-auto w-[min(92vw,36rem)] rounded-2xl bg-white p-0 text-ink shadow-xl backdrop:bg-black/75"
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div className="flex items-center justify-between gap-3 p-3 pl-5">
          <span className="truncate font-bold">{alt}</span>
          <button
            type="button"
            aria-label="Tutup foto profil"
            onClick={() => dialog.current?.close()}
            className="shrink-0 cursor-pointer rounded-full bg-primary p-2.5"
          >
            <X className="size-5" />
          </button>
        </div>
        {open && (previewError ? (
          <p role="status" className="p-6 text-center">Foto tidak dapat dimuat.</p>
        ) : (
          <PortalImage
            src={src}
            alt={alt}
            width={960}
            height={960}
            sizes="(max-width: 626px) 92vw, 576px"
            referrerPolicy="no-referrer"
            loading="eager"
            className="h-auto max-h-[72dvh] w-full bg-zinc-950 object-contain"
            onError={() => setPreviewError(true)}
          />
        ))}
      </dialog>
    </>
  );
}
