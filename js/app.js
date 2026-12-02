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
