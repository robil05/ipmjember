import assert from "node:assert/strict";
import test from "node:test";
import { splitParagraphs } from "../src/lib/profile-text";

test("Profil dan sejarah panjang tetap lengkap hingga kalimat terakhir", () => {
  const input = "Periode 2016–2018. ".repeat(80) + "IPM Jember: Rumah aktualisasi pelajar.";
  const parts = splitParagraphs(input);
  assert.ok(parts.length > 2);
  assert.equal(parts.join(" "), input);
  assert.equal(parts.at(-1), "IPM Jember: Rumah aktualisasi pelajar.");
});

test("Paragraf dari admin dipertahankan termasuk teks panjang tanpa titik", () => {
  const long = "Kader ".repeat(600).trim();
  assert.deepEqual(splitParagraphs("Satu.\r\n\r\n" + long + "\nPenutup."), ["Satu.", long, "Penutup."]);
  assert.deepEqual(splitParagraphs(null), []);
});
