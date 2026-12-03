// ===== หลังบ้าน: เข้าสู่ระบบ แท็บ และการวาดหน้าจอ =====

const TOKEN_KEY = "kd_admin_token";
let TAB = "shops";
const TABS = { shops: ["🍽️ ร้านอาหาร", shopsTab], cats: ["🖼️ รูปหน้าเว็บ", catsTab], news: ["📰 ข่าวสาร", newsTab], videos: ["🎬 คลิป", videosTab], accounts: ["👤 บัญชีแอดมิน", accountsTab] };

// ธีมเดียวกับหน้าเว็บ
try { const th = JSON.parse(localStorage.getItem("kd2_theme")); if (th) document.documentElement.dataset.theme = th } catch (e) { }

let TOKEN_MODE = false; // true = แสดงฟอร์มเข้าด้วย GitHub token

function loginView(msg) {
  const hasAcc = (window.ADMINS || []).length > 0, tokenMode = TOKEN_MODE || !hasAcc;
  const err = msg ? `<div style="color:var(--pri);margin-top:8px">${esc(msg)}</div>` : "";
  const form = tokenMode
    ? `${hasAcc ? "" : `<div class="warn">ยังไม่มีบัญชีแอดมิน เข้าด้วย GitHub token ก่อน แล้วสร้างไอดี/รหัสผ่านในแท็บ 👤 บัญชีแอดมิน</div>`}
<label class="lb">GitHub token<input id="tk" type="password" placeholder="github_pat_..." onkeydown="if(event.key=='Enter')adminLogin()"></label>
<label class="row" style="gap:6px;margin:6px 0"><input id="rm" type="checkbox" style="width:auto"> จำไว้ในเครื่องนี้ (ใช้เฉพาะเครื่องส่วนตัว)</label>
<button class="btn" onclick="adminLogin()">เข้าสู่ระบบ</button>${err}
<div class="mut" style="margin-top:8px">ใช้ Fine-grained token ที่ให้สิทธิ์ <b>Contents: Read and write</b> เฉพาะ repo ${GH.repo}</div>
${hasAcc ? `<div style="margin-top:8px"><a href="#" onclick="TOKEN_MODE=false;loginView();return false">← เข้าด้วยไอดี/รหัสผ่าน</a></div>` : ""}`
    : `<label class="lb">ไอดี<input id="lg_id" autocomplete="username" onkeydown="if(event.key=='Enter')$('#lg_pw').focus()"></label>
<label class="lb">รหัสผ่าน<input id="lg_pw" type="password" autocomplete="current-password" onkeydown="if(event.key=='Enter')pwLogin()"></label>
<button class="btn" onclick="pwLogin()">เข้าสู่ระบบ</button><div id="lg_msg" style="color:var(--pri);margin-top:8px">${msg ? esc(msg) : ""}</div>
<div class="mut" style="margin-top:8px"><a href="#" onclick="TOKEN_MODE=true;loginView();return false">เข้าด้วย GitHub token</a></div>`;
  $("#app").innerHTML = `<div class="login"><div class="hero"><h1>🔐 หลังบ้าน</h1>กินไหนดี พัทลุง</div><div class="box">${form}</div>
<div style="text-align:center"><a href="./" class="mut">← กลับหน้าเว็บ</a></div></div>`;
}

// fromPw = token มาจากการเข้าด้วยไอดี/รหัสผ่าน (เก็บไว้แค่จนปิดแท็บ)
// ถ้าไม่ส่ง tk มา จะอ่านจากช่อง token ในฟอร์ม
async function adminLogin(tk, fromPw, restored) {
  tk = tk || ($("#tk") ? $("#tk").value.trim() : "");
  if (!tk) return;
  GH.token = tk;
  $("#app").innerHTML = `<div class="login box">⏳ กำลังตรวจสอบ...</div>`;
  try {
    await ghCheckToken();
    if (!restored) {
      const store = !fromPw && $("#rm") && $("#rm").checked ? localStorage : sessionStorage;
      store.setItem(TOKEN_KEY, tk);
    }
    await loadSite();
  } catch (e) {
    clearSession();
    loginView(e.status == 401
      ? (fromPw ? "token ในบัญชีนี้หมดอายุหรือถูกยกเลิก ให้เข้าด้วย token ใหม่ แล้วตั้งรหัสผ่านใหม่" : "token ไม่ถูกต้องหรือหมดอายุ")
      : e.status == 404 ? "token นี้เข้าถึง repo ไม่ได้" : "เข้าสู่ระบบไม่สำเร็จ: " + e.message);
  }
}

function clearSession() {
  GH.token = null; MY_ID = null; ACCOUNTS = null;
  localStorage.removeItem(TOKEN_KEY); sessionStorage.removeItem(TOKEN_KEY); sessionStorage.removeItem("kd_admin_id");
}

async function loadSite() {
  $("#app").innerHTML = `<div class="login box">⏳ กำลังโหลดข้อมูล...</div>`;
  const r = await ghLoadContent();
  SITE = r.site; LOADED_SHA = r.sha;
  SITE.shops = SITE.shops || []; SITE.catImg = SITE.catImg || {}; SITE.news = SITE.news || []; SITE.videos = SITE.videos || [];
  SITE.hero = { imgs: [], tint: "mid", ...(SITE.hero || {}) };
  SITE.play = { wheel: "", fortune: "", tint: "mid", ...(SITE.play || {}) };
  NEW_FILES = {}; DEL_FILES = new Set(); PREV = {}; CHANGES = []; SHOP_EDIT = null; NEWS_EDIT = null;
  render();
}

function reloadSite() {
  const dr = openDraft();
  if ((CHANGES.length || dr) && !confirm(`ทิ้งการแก้ไขที่ยังไม่เผยแพร่${dr ? ` (รวมถึง "${dr.trim()}" ที่ยังไม่ได้กดบันทึก)` : ""} แล้วโหลดข้อมูลล่าสุดใหม่?

ถ้าอยากเก็บไว้ ให้กด "ยกเลิก" แล้วกด "🚀 เผยแพร่ขึ้นเว็บ" ก่อน`)) return;
  CHANGES = [];
  loadSite().catch(e => toast("โหลดไม่สำเร็จ: " + e.message));
}

function adminLogout() {
  if ((CHANGES.length || openDraft()) && !confirm("ยังมีการแก้ไขที่ไม่ได้เผยแพร่ ออกจากระบบเลยไหม?")) return;
  CHANGES = []; SITE = null; TOKEN_MODE = false;
  clearSession();
  loginView();
}

function goTab(t) {
  if ((SHOP_EDIT || NEWS_EDIT) && !confirm("ยังไม่ได้กดตกลงในฟอร์ม ออกจากหน้านี้เลยไหม?")) return;
  if (SHOP_EDIT) shopCancel(); if (NEWS_EDIT) newsCancel();
  if (t == "accounts") ACCOUNTS = null; // โหลดรายชื่อล่าสุดทุกครั้งที่เปิดแท็บ
  TAB = t; render(); scrollTo(0, 0);
}

function render() {
  if (!SITE) return;
  const dr = openDraft(), n = CHANGES.length + (dr ? 1 : 0);
  $("#app").innerHTML = `<header><span class="logo">🔐 หลังบ้าน กินไหนดี พัทลุง</span><nav>${Object.entries(TABS).map(([k, t]) => `<button class="${TAB == k ? "on" : ""}" onclick="goTab('${k}')">${t[0]}</button>`).join("")}<a href="./" target="_blank" rel="noopener"><button>🌐 ดูหน้าเว็บ</button></a><button onclick="adminLogout()">ออกจากระบบ</button></nav></header>
<div class="pubbar ${n ? "on" : ""}"><div class="grow">${n ? `📝 มีการแก้ไข ${n} รายการที่ยังไม่ขึ้นเว็บ<div class="mut">${esc([...CHANGES.slice(-3), ...(dr ? [dr.trim() + " (ยังไม่กดบันทึก: กดเผยแพร่แล้วจะบันทึกให้)"] : [])].join(" · "))}</div>` : "✅ ข้อมูลตรงกับหน้าเว็บแล้ว"}</div>
<button class="btn alt sm" onclick="reloadSite()">🔄 โหลดใหม่</button><button class="btn" ${n && !BUSY ? "" : "disabled"} onclick="publish()">${BUSY ? "⏳ กำลังเผยแพร่..." : "🚀 เผยแพร่ขึ้นเว็บ"}</button></div>
<main>${TABS[TAB][1]()}</main>`;
}

// เริ่มต้น: ถ้าเคยจำ token ไว้ให้เข้าระบบอัตโนมัติ
const savedToken = sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY);
MY_ID = sessionStorage.getItem("kd_admin_id");
if (savedToken) adminLogin(savedToken, !!MY_ID, true); else loginView();
