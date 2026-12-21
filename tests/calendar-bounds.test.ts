import test from "node:test";
import assert from "node:assert/strict";
import { calendarMonth } from "../src/lib/calendar";

test("Navigasi kalender berhenti di kedua batas tanpa menghalangi bulan di dalam rentang", () => {
  const read = (month: string) => calendarMonth(month, "2026-12-19");
  assert.equal(read("1900-01").canGoBack, false);
  assert.equal(read("2099-12").canGoForward, false);
  assert.equal(read(read("1900-01").next).canGoBack, true);
  assert.equal(read(read("2099-12").previous).canGoForward, true);
});
