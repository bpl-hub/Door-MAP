// Google Apps Script: เก็บข้อมูลแมพประตู ใช้ร่วมกันทุกเครื่อง
const PASS = "Flash123";   // รหัสเดียวกับรหัสเข้าหน้าแก้ไข เปลี่ยนได้
const CHUNK = 8000;

function doGet() {
  const p = PropertiesService.getScriptProperties();
  const n = Number(p.getProperty("n") || 0);
  let s = "";
  for (let i = 0; i < n; i++) s += p.getProperty("c" + i);
  return ContentService.createTextOutput(s || "[]").setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  let out = { ok: false, error: "bad" };
  try {
    const body = JSON.parse(e.postData.contents);
    if (body.pass !== PASS) {
      out = { ok: false, error: "pass" };
    } else if (Array.isArray(body.data) && body.data.length) {
      const s = JSON.stringify(body.data);
      const p = PropertiesService.getScriptProperties();
      const old = Number(p.getProperty("n") || 0);
      const n = Math.ceil(s.length / CHUNK);
      for (let i = 0; i < n; i++) p.setProperty("c" + i, s.substr(i * CHUNK, CHUNK));
      for (let i = n; i < old; i++) p.deleteProperty("c" + i);
      p.setProperty("n", String(n));
      out = { ok: true };
    }
  } catch (err) {}
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}
