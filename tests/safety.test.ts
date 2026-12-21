import assert from "node:assert/strict";
import test from "node:test";
import sharp from "sharp";
import { publicContent } from "../src/lib/public-content";
import { prepareImage } from "../src/lib/upload-image";
import { isLocalPath, isHttpUrl, adminReviewSchema } from "../src/lib/validation";

test("Respons publik tidak menyertakan data moderasi", () => {
  const row = { id: "one", reviewedById: "admin", reviewNote: "internal", reviewedAt: new Date() };
  assert.deepEqual(publicContent(row), { id: "one" });
  assert.equal(row.reviewNote, "internal");
});

test("Revisi memerlukan catatan", () => {
  const input = { entityType: "article", action: "REJECT", id: "article-123" };
  assert.equal(adminReviewSchema.safeParse(input).success, false);
  assert.equal(adminReviewSchema.safeParse({ ...input, reviewNote: "Cek tanggal" }).success, true);
});

test("Tujuan login tetap lokal", () => {
  assert.ok(isLocalPath("/dashboard/tulis?item=1"));
  for (const path of ["//example.org", "/\\example.org", "https://example.org", "/\n/"])
    assert.equal(isLocalPath(path), false);
});

test("Tautan eksternal memerlukan URL HTTP yang valid", () => {
  assert.ok(isHttpUrl("https://example.org/daftar"));
  for (const value of ["http://", "data:text/plain,abc", "https://user@example.org"])
    assert.equal(isHttpUrl(value), false);
});

const png = (width: number) => sharp({
  create: { width, height: 100, channels: 3, background: "white" },
}).png().toBuffer();

test("Gambar dinormalisasi ke WebP tanpa memperbesar sumber", async () => {
  for (const width of [64, 2400]) {
    const output = await prepareImage(await png(width), "image/png");
    const metadata = await sharp(output).metadata();
    assert.equal(metadata.format, "webp");
    assert.equal(metadata.width, Math.min(width, 1920));
  }
});

test("Unggahan rusak dan tipe tidak sesuai ditolak", async () => {
  const data = await png(20);
  await assert.rejects(prepareImage(data.subarray(0, 20), "image/png"));
  await assert.rejects(prepareImage(data, "image/jpeg"));
});
