import assert from "node:assert/strict";
import test from "node:test";
import { compareLeadership, leadershipDepartment } from "../src/lib/leadership";

const leader = (jabatan: string | null, bidang = "") => ({ jabatan, bidang });

test("Pimpinan harian didahulukan meski data awal acak atau bidang kosong", () => {
  const rows = [
    leader("Bendahara Umum"), leader("Ketua Bidang", "Bidang Organisasi"),
    leader("Bendahara 1"), leader("Ketua Umum"), leader("Sekretaris Umum"),
  ];
  assert.deepEqual([...rows].sort(compareLeadership), [rows[3], rows[4], rows[0], rows[2], rows[1]]);
});

test("Variasi jabatan dan jabatan kosong tidak mengacaukan urutan", () => {
  const rows = [leader(null), leader("Bendahara I"), leader(" SEKERTARIS   UMUM "), leader("ketua umum")];
  assert.deepEqual([...rows].sort(compareLeadership), [rows[3], rows[2], rows[1], rows[0]]);
});

test("Setiap bidang menampilkan ketua, sekretaris, lalu anggota sesuai urutan awal", () => {
  const bidang = "Bidang Organisasi";
  const rows = [
    leader("Ketua Bidang", "Bidang Perkaderan"),
    { ...leader("Anggota Bidang", bidang), id: 2 },
    leader("Sekretaris Bidang Organisasi", bidang),
    { ...leader("Anggota Bidang", bidang), id: 1 },
    leader("Ketua Bidang", bidang),
  ];
  assert.deepEqual([...rows].sort(compareLeadership), [rows[4], rows[2], rows[1], rows[3], rows[0]]);
});

test("Filter KSB mengenali jabatan harian tanpa menimpa bidang yang terisi", () => {
  for (const role of ["Ketua Umum", "Sekertaris Umum", "Bendahara Umum", "Bendahara I", "Bendahara 1"]) {
    assert.equal(leadershipDepartment({ jabatan: role, bidang: null }), "Bidang Pengurus Harian");
  }
  assert.equal(leadershipDepartment(leader("Ketua Bidang")), "");
  assert.equal(leadershipDepartment(leader("Anggota", " bidang organisasi ")), "Bidang Organisasi");
  assert.equal(leadershipDepartment(leader("Ketua Umum", "Bidang Perkaderan")), "Bidang Perkaderan");
});
