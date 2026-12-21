import test from "node:test";
import assert from "node:assert/strict";
import { agendaStatus, parseWibDateInput } from "../src/lib/utils";
import { pageNumber } from "../src/lib/pagination";

const today = parseWibDateInput("2026-12-19");
const yesterday = parseWibDateInput("2026-12-18");
const tomorrow = parseWibDateInput("2026-12-20");

test("Agenda tetap berlangsung hingga akhir hari terakhir WIB", () => {
  assert.equal(agendaStatus(yesterday, today, today), "Berlangsung");
  assert.equal(agendaStatus(yesterday, today, tomorrow), "Selesai");
  assert.equal(agendaStatus(yesterday, tomorrow, today), "Berlangsung");
});

test("Agenda satu hari mengikuti batas tengah malam Jakarta", () => {
  assert.equal(agendaStatus(yesterday, null, today), "Selesai");
  assert.equal(agendaStatus("2026-12-19T16:59:59Z", null, today), "Berlangsung");
  assert.equal(agendaStatus("2026-12-19T17:00:00Z", null, today), "Akan Datang");
});

test("Nomor halaman harus bilangan bulat positif dalam batas", () => {
  for (const input of [undefined, "-1", "0", "1.5", "abc", "1e30"])
    assert.equal(pageNumber(input), 1);
  assert.equal(pageNumber("3"), 3);
});
