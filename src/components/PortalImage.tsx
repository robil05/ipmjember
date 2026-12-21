import Image, { type ImageProps } from "next/image";

export function PortalImage({ src, alt, ...props }: ImageProps) {
  // Only allow the server optimizer to fetch public, local media.
  const local = typeof src === "string" &&
    /^\/(?:images|api\/media)\/[a-zA-Z0-9_.-]+$/.test(src);
  return <Image {...props} src={src} alt={alt} unoptimized={!local} />;
}
