// ===== บัญชีแอดมิน (ไอดี/รหัสผ่าน) =====
// GitHub token ถูกเข้ารหัส AES-GCM ด้วยกุญแจที่สร้างจากรหัสผ่าน (PBKDF2 600,000 รอบ)
// แล้วเก็บไว้ใน data/admins.js คนที่ไม่รู้รหัสผ่านจะเปิด token ไม่ได้

const ADMINS_PATH = "data/admins.js";
const PBKDF2_ROUNDS = 600000;
const MIN_PW = 10;
let ACCOUNTS = null;   // รายชื่อบัญชีล่าสุดจาก GitHub (โหลดเมื่อเปิดแท็บ)
let MY_ID = null;      // ไอดีที่ใช้เข้าระบบอยู่ (null = เข้าด้วย token)

const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const normId = id => id.trim().toLowerCase();

async function pwKey(pw, salt) {
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(pw), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: PBKDF2_ROUNDS, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}

async function sealToken(id, pw, token) {
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await pwKey(pw, salt), new TextEncoder().encode(token));
  return { id: normId(id), salt: b64FromBytes(salt), iv: b64FromBytes(iv), ct: b64FromBytes(new Uint8Array(ct)), created: new Date().toISOString().slice(0, 10) };
}

// คืนค่า token ถ้ารหัสผ่านถูก ไม่ถูกจะ throw
async function openToken(acc, pw) {
  const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(acc.iv) }, await pwKey(pw, unb64(acc.salt)), unb64(acc.ct));
  return new TextDecoder().decode(pt);
}

// ===== อ่าน/บันทึกรายชื่อบัญชีบน GitHub =====
async function loadAccounts() {
  try {
    const f = await gh(`/contents/${ADMINS_PATH}?ref=${GH.branch}`);
    const m = textFromB64(f.content).match(/window\.ADMINS\s*=\s*([\s\S]*);\s*$/);
    ACCOUNTS = m ? JSON.parse(m[1]) : [];
  } catch (e) { if (e.status == 404) ACCOUNTS = []; else throw e }
}

async function saveAccounts(msg) {
  const text = "// บัญชีแอดมิน (token ถูกเข้ารหัสด้วยรหัสผ่าน): จัดการผ่านหลังบ้าน แท็บ \"บัญชีแอดมิน\" เท่านั้น\nwindow.ADMINS = " + JSON.stringify(ACCOUNTS, null, 2) + ";\n";
  await ghCommit([{ path: ADMINS_PATH, b64: b64FromText(text) }], "หลังบ้าน: " + msg);
}

// ===== แท็บ =====
function accountsTab() {
  if (!ACCOUNTS) {
    loadAccounts().then(render).catch(e => toast("โหลดรายชื่อบัญชีไม่สำเร็จ: " + e.message));
    return `<div class="box">⏳ กำลังโหลด...</div>`;
  }
  return `<h2>👤 บัญชีแอดมิน (${ACCOUNTS.length})</h2>
<div class="mut">แต่ละบัญชีเก็บ GitHub token ที่คุณใช้อยู่ตอนนี้ไว้แบบเข้ารหัส ถ้า token หมดอายุ ให้เข้าระบบด้วย token ใหม่ แล้วตั้งรหัสผ่านของทุกบัญชีใหม่อีกครั้ง</div>
<div class="alist">${ACCOUNTS.map(a => `<div class="aitem"><div class="noimg">👤</div><div class="grow"><b>${esc(a.id)}</b>${a.id == MY_ID ? ` <span class="chip">คุณ</span>` : ""}<div class="mut">ตั้งเมื่อ ${esc(a.created || "-")}</div></div><button class="btn alt sm" onclick="accDel('${esc(a.id)}')">🗑️ ลบ</button></div>`).join("") || "<div class=mut>ยังไม่มีบัญชี</div>"}</div>
<div class="box"><b>➕ สร้างบัญชี / เปลี่ยนรหัสผ่าน</b><div class="mut">ใส่ไอดีเดิมเพื่อเปลี่ยนรหัสผ่านของบัญชีนั้น</div>
<label class="lb">ไอดี<input id="ac_id" autocomplete="off" value="${esc(MY_ID || "")}"></label>
<label class="lb">รหัสผ่าน (อย่างน้อย ${MIN_PW} ตัว)<input id="ac_pw" type="password" autocomplete="new-password"></label>
<label class="lb">ยืนยันรหัสผ่าน<input id="ac_pw2" type="password" autocomplete="new-password"></label>
<button class="btn" ${BUSY ? "disabled" : ""} onclick="accSave()">💾 บันทึกบัญชี</button></div>`;
}

async function accSave() {
  const id = normId($("#ac_id").value), pw = $("#ac_pw").value, pw2 = $("#ac_pw2").value;
  if (!/^[a-z0-9._-]{3,30}$/.test(id)) { toast("ไอดีใช้ a-z 0-9 . _ - ยาว 3–30 ตัว"); return }
  if (pw.length < MIN_PW) { toast(`รหัสผ่านต้องยาวอย่างน้อย ${MIN_PW} ตัว`); return }
  if (pw != pw2) { toast("รหัสผ่านไม่ตรงกัน"); return }
  BUSY = true; toast("⏳ กำลังบันทึกบัญชี...");
  try {
    await loadAccounts();
    const acc = await sealToken(id, pw, GH.token), had = ACCOUNTS.some(a => a.id == id);
    ACCOUNTS = ACCOUNTS.filter(a => a.id != id).concat(acc);
    await saveAccounts((had ? "เปลี่ยนรหัสผ่านบัญชี " : "สร้างบัญชีแอดมิน ") + id);
    toast(`✅ บันทึกบัญชี ${id} แล้ว ใช้เข้าระบบได้ภายใน 1–10 นาที`);
  } catch (e) { toast("❌ บันทึกไม่สำเร็จ: " + e.message) }
  finally { BUSY = false; render() }
}

async function accDel(id) {
  if (!confirm(`ลบบัญชี "${id}" ใช่ไหม?`)) return;
  BUSY = true;
  try {
    await loadAccounts();
    ACCOUNTS = ACCOUNTS.filter(a => a.id != id);
    await saveAccounts("ลบบัญชีแอดมิน " + id);
    toast("✅ ลบบัญชีแล้ว");
  } catch (e) { toast("❌ ลบไม่สำเร็จ: " + e.message) }
  finally { BUSY = false; render() }
}

// ===== เข้าระบบด้วยไอดี/รหัสผ่าน =====
async function pwLogin() {
  const id = normId($("#lg_id").value), pw = $("#lg_pw").value;
  if (!id || !pw) return;
  const acc = (window.ADMINS || []).find(a => a.id == id);
  $("#lg_msg").textContent = "⏳ กำลังตรวจสอบ...";
  let token = null;
  try { if (acc) token = await openToken(acc, pw) } catch (e) { }
  if (!token) { $("#lg_msg").textContent = "ไอดีหรือรหัสผ่านไม่ถูกต้อง"; return }
  MY_ID = id;
  sessionStorage.setItem("kd_admin_id", id);
  adminLogin(token, true);
}
