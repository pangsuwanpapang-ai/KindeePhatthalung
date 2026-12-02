// ===== หลังบ้าน: เข้าสู่ระบบ แท็บ และการวาดหน้าจอ =====

const TOKEN_KEY = "kd_admin_token";
let TAB = "shops";
const TABS = { shops: ["🍽️ ร้านอาหาร", shopsTab], cats: ["🖼️ รูปหมวดหมู่", catsTab], news: ["📰 ข่าวสาร", newsTab], videos: ["🎬 คลิป", videosTab] };

// ธีมเดียวกับหน้าเว็บ
try { const th = JSON.parse(localStorage.getItem("kd_theme")); if (th) document.documentElement.dataset.theme = th } catch (e) { }

function loginView(msg) {
  $("#app").innerHTML = `<div class="login"><div class="hero"><h1>🔐 หลังบ้าน</h1>กินไหนดี พัทลุง</div><div class="box">
<label class="lb">GitHub token<input id="tk" type="password" placeholder="github_pat_..." onkeydown="if(event.key=='Enter')adminLogin()"></label>
<label class="row" style="gap:6px;margin:6px 0"><input id="rm" type="checkbox" style="width:auto"> จำไว้ในเครื่องนี้ (ใช้เฉพาะเครื่องส่วนตัว)</label>
<button class="btn" onclick="adminLogin()">เข้าสู่ระบบ</button><div class="mut" style="margin-top:8px">${msg ? `<span style="color:var(--pri)">${esc(msg)}</span><br>` : ""}ใช้ Fine-grained token ที่ให้สิทธิ์ <b>Contents: Read and write</b> เฉพาะ repo ${GH.repo}</div></div>
<div style="text-align:center"><a href="./" class="mut">← กลับหน้าเว็บ</a></div></div>`;
}

async function adminLogin(saved) {
  const tk = saved || $("#tk").value.trim();
  if (!tk) return;
  GH.token = tk;
  if (!saved) $("#app").innerHTML = `<div class="login box">⏳ กำลังตรวจสอบ...</div>`;
  try {
    await ghCheckToken();
    if (!saved) {
      const store = $("#rm") && $("#rm").checked ? localStorage : sessionStorage;
      store.setItem(TOKEN_KEY, tk);
    }
    await loadSite();
  } catch (e) {
    GH.token = null; localStorage.removeItem(TOKEN_KEY); sessionStorage.removeItem(TOKEN_KEY);
    loginView(e.status == 401 ? "token ไม่ถูกต้องหรือหมดอายุ" : e.status == 404 ? "token นี้เข้าถึง repo ไม่ได้" : "เข้าสู่ระบบไม่สำเร็จ: " + e.message);
  }
}

async function loadSite() {
  $("#app").innerHTML = `<div class="login box">⏳ กำลังโหลดข้อมูล...</div>`;
  const r = await ghLoadContent();
  SITE = r.site; LOADED_SHA = r.sha;
  SITE.shops = SITE.shops || []; SITE.catImg = SITE.catImg || {}; SITE.news = SITE.news || []; SITE.videos = SITE.videos || [];
  NEW_FILES = {}; DEL_FILES = new Set(); PREV = {}; CHANGES = []; SHOP_EDIT = null; NEWS_EDIT = null;
  render();
}

function reloadSite() {
  if (CHANGES.length && !confirm("ทิ้งการแก้ไขที่ยังไม่เผยแพร่ แล้วโหลดข้อมูลล่าสุดใหม่?")) return;
  CHANGES = [];
  loadSite().catch(e => toast("โหลดไม่สำเร็จ: " + e.message));
}

function adminLogout() {
  if (CHANGES.length && !confirm("ยังมีการแก้ไขที่ไม่ได้เผยแพร่ ออกจากระบบเลยไหม?")) return;
  CHANGES = []; GH.token = null; SITE = null;
  localStorage.removeItem(TOKEN_KEY); sessionStorage.removeItem(TOKEN_KEY);
  loginView();
}

function goTab(t) {
  if ((SHOP_EDIT || NEWS_EDIT) && !confirm("ยังไม่ได้กดตกลงในฟอร์ม ออกจากหน้านี้เลยไหม?")) return;
  if (SHOP_EDIT) shopCancel(); if (NEWS_EDIT) newsCancel();
  TAB = t; render(); scrollTo(0, 0);
}

function render() {
  if (!SITE) return;
  const n = CHANGES.length;
  $("#app").innerHTML = `<header><span class="logo">🔐 หลังบ้าน กินไหนดี พัทลุง</span><nav>${Object.entries(TABS).map(([k, t]) => `<button class="${TAB == k ? "on" : ""}" onclick="goTab('${k}')">${t[0]}</button>`).join("")}<a href="./" target="_blank" rel="noopener"><button>🌐 ดูหน้าเว็บ</button></a><button onclick="adminLogout()">ออกจากระบบ</button></nav></header>
<div class="pubbar ${n ? "on" : ""}"><div class="grow">${n ? `📝 มีการแก้ไข ${n} รายการที่ยังไม่ขึ้นเว็บ<div class="mut">${esc(CHANGES.slice(-3).join(" · "))}</div>` : "✅ ข้อมูลตรงกับหน้าเว็บแล้ว"}</div>
<button class="btn alt sm" onclick="reloadSite()">🔄 โหลดใหม่</button><button class="btn" ${n && !BUSY ? "" : "disabled"} onclick="publish()">${BUSY ? "⏳ กำลังเผยแพร่..." : "🚀 เผยแพร่ขึ้นเว็บ"}</button></div>
<main>${TABS[TAB][1]()}</main>`;
}

// เริ่มต้น: ถ้าเคยจำ token ไว้ให้เข้าระบบอัตโนมัติ
const savedToken = sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY);
if (savedToken) adminLogin(savedToken); else loginView();
