// Run against local demo data with playwright-core and Edge.
// Requires a seeded demo server at 127.0.0.1:34201 with ENABLE_DEV_LOGIN=true.
// Run with node tests/portal-browser.mjs. Provide playwright-core via NODE_PATH if external.
import { createRequire } from "node:module";
import assert from "node:assert/strict";
const { chromium } = createRequire(import.meta.url)("playwright-core");

(async () => {
  const browser = await chromium.launch({ channel: "msedge" });
  try {
    const page = await browser.newPage({
      baseURL: "http://127.0.0.1:34201",
      viewport: { width: 390, height: 844 },
    });
    page.setDefaultTimeout(18000);
    const main = page.locator("main");
    const go = async path => {
      const response = await page.goto(path, { waitUntil: "networkidle" });
      assert.equal(response.status(), 200, path);
    };
    for (const path of ["/berita", "/opini"]) {
      for (const keyword of ["%", "_"]) {
        await go(path + "?q=" + encodeURIComponent(keyword));
        assert.equal(await main.locator("h2,h3").count(), 0, path + keyword);
      }
      await go(path + "?q=pelajar");
      assert.ok(await main.locator("h2,h3").count() > 0);
      console.log(path, "OK");
    }

    await go("/direktori?q=Ambulu");
    const search = page.getByLabel("Cari pimpinan");
    assert.equal(await search.inputValue(), "Ambulu");
    await page.getByLabel("Kecamatan", {exact:true}).selectOption({label:"Ambulu"});
    await page.getByText("Atur ulang", {exact:true}).click();
    await page.reload({waitUntil:"networkidle"});
    assert.equal(await search.inputValue(), "");
    assert.equal(new URL(page.url()).search, "");
    console.log("Direktori OK");

    await go("/profil");
    const leaders = page.getByLabel("Cari struktur pimpinan");
    await leaders.fill("Nabilaa");
    await main.getByText(/Tidak ada pimpinan yang cocok/).waitFor();
    await leaders.fill("Nabila");
    await main.getByRole("button", {name:/Pengurus Harian/}).click();
    const open = async () => {
      await main.getByRole("link", {name:/Nabila/}).click();
      await page.waitForURL("**/penulis/**");
    };
    const check = async () => {
      await leaders.waitFor();
      assert.equal(await leaders.inputValue(), "Nabila");
      assert.equal(await main.getByRole("button",{name:/Pengurus Harian/}).getAttribute("aria-pressed"),"true");
    };
    await open();
    await page.goBack();
    await check();
    await open();
    await main.getByText("Kembali ke Profil PD IPM").click();
    await check();
    console.log("Profil OK");

    for (const [month, direction] of [["1900-01","sebelumnya"],["2099-12","berikutnya"]]) {
      await go("/agenda/kalender?bulan=" + month);
      assert.equal(await main.getByLabel("Bulan " + direction).count(),0);
      assert.equal(await main.locator('a[aria-label^="Bulan "]').count(),1);
    }
    console.log("Kalender OK");
    await go("/login");
    await page.getByRole("button",{name:/Admin PD IPM/}).click();
    await page.waitForURL("**/admin");
    for (const path of ["/admin","/dashboard","/profil-saya","/admin/pengguna"]) {
      await go(path);
      assert.equal(new URL(page.url()).pathname,path);
      console.log(path,await page.locator("h1").first().innerText());
    }
  } finally {
    await browser.close();
  }
})();
