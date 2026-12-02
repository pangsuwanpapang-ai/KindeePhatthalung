// ===== ตัวควบคุมหลัก: เมนู การเปลี่ยนหน้า และการวาดหน้าจอ =====

const PAGES = { home, list, shop, news, vid, prof };
const HASH_PAGES = ["home", "list", "news", "vid", "prof"];

function go(v, x, keep) {
  V = v;
  if (v == "list") { cat = x || null; sb = ""; if (!keep) q = "" }
  if (v == "shop") cur = x;
  try { location.hash = v } catch (e) { }
  render();
  scrollTo(0, 0);
}

function nav() {
  const t = [["home", "หน้าแรก"], ["list", "ร้านอาหาร"], ["news", "ข่าวสาร"], ["vid", "พาไปกิน"], ["prof", "โปรไฟล์"]];
  return `<header><span class="logo" onclick="go('home')">🍜 กินไหนดี พัทลุง</span><nav>${t.map(a => `<button class="${V == a[0] ? "on" : ""}" onclick="go('${a[0]}')">${a[1]}</button>`).join("")}<button onclick="tgTheme()" aria-label="สลับโหมดสว่าง/มืด" title="สลับโหมดสว่าง/มืด">${isDark() ? "☀️" : "🌙"}</button></nav></header>`;
}

function footer() {
  return `<footer><b>🍜 กินไหนดี พัทลุง</b><div class="mut">เว็บแนะนำร้านอาหารและคาเฟ่ในอำเภอเมือง จังหวัดพัทลุง พร้อมผู้ช่วย AI<br>ติดต่อ: <a href="tel:0624574037">062-457-4037</a> · ข้อมูลร้านรวบรวมจากหน้าร้านบน Wongnai</div></footer>`;
}

function render() {
  if (!user) { login(); return }
  // จำสถานะแชตไว้ ไม่ให้หายเมื่อวาดหน้าใหม่
  const ch = $("#chat"), on = ch && ch.classList.contains("on"), mh = $("#msgs") ? $("#msgs").innerHTML : null;
  $("#app").innerHTML = nav() + `<main>${PAGES[V]()}</main>` + footer() + chatHTML();
  if (mh) $("#msgs").innerHTML = mh;
  if (on) $("#chat").classList.add("on");
}

// ===== เริ่มต้น =====
try { const h0 = location.hash.slice(1); if (HASH_PAGES.includes(h0)) V = h0 } catch (e) { }
render();

addEventListener("hashchange", () => {
  const h = location.hash.slice(1);
  if (user && h != V && HASH_PAGES.includes(h)) { V = h; render() }
});

// เชื่อมต่อที่เก็บข้อมูลร่วม (ใช้ได้เมื่อเปิดผ่าน Claude Artifacts เท่านั้น
// ถ้าเปิดไฟล์ในเครื่องปกติ จะใช้ localStorage แทนโดยอัตโนมัติ)
(async function init(n) {
  try {
    if (!window.claude) { if (n < 20) setTimeout(() => init(n + 1), 500); return }
    AS = await claude.use("assets");
    DB = await claude.use("db");
    if (DB) {
      DB.collection("videos").orderBy("t", "desc").onSnapshot(s => { vids = s.docs.map(d => d.data()); if (V == "vid") render() }, () => { });
      DB.collection("news").orderBy("d", "desc").onSnapshot(s => { NW = s.docs.map(d => ({ ...d.data(), id: d.id })); if (V == "news" || V == "home") render() }, () => { });
      DB.collection("shopimg").onSnapshot(s => { Object.keys(SI).forEach(k => delete SI[k]); s.docs.forEach(d => SI[d.id] = d.data().u); if (V != "vid") render() }, () => { });
      DB.collection("catimg").onSnapshot(s => { CS = {}; s.docs.forEach(d => CS[d.id] = d.data().u); if (V == "home") render() }, () => { });
    }
    if (V == "vid") render();
  } catch (e) { console.error(e) }
})(0);
