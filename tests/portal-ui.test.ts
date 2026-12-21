import assert from "node:assert/strict";
import test from "node:test";
import { calendarMonth } from "../src/lib/calendar";
import { youtubeIds } from "../src/lib/gallery";

test("Kalender memakai Senin sebagai awal pekan dan mengenali tahun kabisat", () => {
  const feb = calendarMonth("2024-02","2026-12-19");
  assert.equal(feb.offset,3);
  assert.equal(feb.length,29);
  assert.equal(calendarMonth("2025-02","2026-12-19").length,28);
});

test("Perpindahan tahun dan input bulan yang tidak valid", () => {
  const dec = calendarMonth("2026-13","2026-12-19");
  assert.equal(dec.next,"2027-01");
  assert.equal(calendarMonth(dec.next,"2026-12-19").previous,dec.month);
});

test("Galeri memakai ID video unik dari URL YouTube", () => {
  assert.deepEqual(youtubeIds("https://youtu.be/abcdefghijk https://www.youtube.com/watch?v=abcdefghijk&t=2 https://youtube.com/shorts/12345678901"),
    ["abcdefghijk","12345678901"]);
  assert.deepEqual(youtubeIds("https://example.org/watch?v=abcdefghijk"),[]);
});
