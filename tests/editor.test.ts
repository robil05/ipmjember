import assert from "node:assert/strict";
import test from "node:test";
import { formatSelection, normalizeTags, writingStats } from "../src/lib/editor";

test("Format mempertahankan pilihan dan baris daftar",()=>{
  assert.equal(formatSelection("**teks**","IPM"),"**IPM**");
  assert.equal(formatSelection("\n- poin\n","satu\ndua"),"\n- satu\n- dua\n");
  assert.equal(formatSelection("*contoh*",""),"*contoh*");
});
test("Tag unik mempertahankan kapitalisasi pertama",()=>{
  assert.equal(normalizeTags("IPM, , ipm, Jember,"),"IPM, Jember");
});
test("Estimasi baca tidak menghitung simbol pemformatan",()=>{
  assert.deepEqual(writingStats("## Judul\n- Isi"),{words:2,minutes:1});
  assert.equal(writingStats("kata ".repeat(201)).minutes,2);
  assert.equal(writingStats("").minutes,0);
});
