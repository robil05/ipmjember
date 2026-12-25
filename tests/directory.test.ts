import assert from "node:assert/strict";
import test from "node:test";
import { references, blank, districts, unitSchema, validateRelation, filterDirectory } from "../src/lib/directory";

test("Peta memuat 31 kecamatan dan referensi unik dengan induk valid",()=>{
  assert.equal(new Set(districts).size,31);
  assert.equal(new Set(references.map(u=>u.id)).size,references.length);
  for(const u of references){
    assert.ok(!u.district || districts.includes(u.district));
    assert.equal(validateRelation(u,u.id,references),"");
  }
});
test("Pencarian dan filter induk dapat digabung",()=>{
  const rows=filterDirectory(references,"smp","PR","Wuluhan","pc-wuluhan");
  assert.equal(rows.length,3);
  assert.equal(filterDirectory(references,"smp","PC","","").length,0);
});
test("Koordinat harus lengkap dan berada dalam rentang Jember",()=>{
  const data={...blank,name:"PC Contoh",district:"Ajung",lat:-8.2,lng:113.65};
  assert.ok(unitSchema.safeParse(data).success);
  for(const changes of [{lat:null},{lng:0},{district:""},{instagram:"https://example.org"},{parent:"pc-abc"}])
    assert.equal(unitSchema.safeParse({...data,...changes}).success,false);
});
test("Cabang berisi ranting aktif dilindungi",()=>{
  const unit=references.find(u=>u.id==="pc-wuluhan")!;
  assert.ok(validateRelation({...unit,published:false},unit.id,references));
  assert.ok(validateRelation({...blank,kind:"PR",parent:"tidak-ada"},"baru",references));
  assert.ok(validateRelation(unit,"duplikat",references));
});

test("PC IPM Kasiyan dapat dicari dan muncul sekali di Kecamatan Puger", () => {
  const rows = filterDirectory(references, "kasiyan", "PC", "Puger", "");
  assert.deepEqual(rows.map(row => row.id), ["pc-kasiyan"]);
  assert.equal(rows[0].published, true);
  assert.equal(rows[0].name, "PC IPM Kasiyan");
});
