import test from "node:test";
import assert from "node:assert/strict";
import { canEditArticle, canPublish, isScheduled, parseSchedule, wibInput } from "../src/lib/publication";

test("Tanggal jadwal harus valid dan setelah waktu sekarang dalam WIB",()=>{
  const now=Date.parse("2027-01-01T16:59:59Z");
  assert.equal(parseSchedule("2027-01-02T00:00",now)?.getTime(),now+1000);
  assert.equal(wibInput(now+1000),"2027-01-02T00:00");
  assert.equal(parseSchedule("2027-01-01T23:59",now),null);
  assert.equal(parseSchedule("2027-02-30T12:30",now),null);
});

test("Status jadwal berakhir tepat saat terbit",()=>{
  const row={status:"PUBLISHED",publishedAt:new Date(1000)};
  assert.ok(isScheduled(row,999));
  assert.equal(isScheduled(row,1000),false);
  assert.equal(isScheduled({...row,status:"DRAFT"},999),false);
});

test("Editor hanya mengelola kiriman dan tulisan terbit penulis lain",()=>{
  const editor={id:"editor",role:"EDITOR"};
  assert.ok(canPublish(editor.role));
  assert.equal(canPublish("USER"),false);
  for (const status of ["PENDING","PUBLISHED","REJECTED","DRAFT"]) {
    assert.equal(canEditArticle(editor,{authorId:"someone",status}),["PENDING","PUBLISHED"].includes(status));
    assert.ok(canEditArticle(editor,{authorId:editor.id,status}));
  }
});
