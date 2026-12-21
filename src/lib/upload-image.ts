import sharp from "sharp";

export async function prepareImage(input: Buffer, mime: string) {
  const image = sharp(input, { limitInputPixels: 25_000_000, failOn: "warning" });
  const meta = await image.metadata();
  if (mime !== "image/" + meta.format || (meta.pages ?? 1) !== 1) {
    throw new Error("Unsupported image");
  }
  return image.rotate()
    .resize(1920, 1920, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 85 })
    .toBuffer();
}
